import { ApiError, GoogleGenAI, type GenerateContentConfig, type GenerateContentResponse } from "@google/genai";
import { z } from "zod";
import { Guide, type Claim, type StoredGuide } from "@/lib/schema";
import { EXTRACT_SYSTEM, RESEARCH_SYSTEM, VERIFY_SYSTEM } from "./prompts";

/**
 * Agent pipeline on the Gemini API free tier.
 * research (Google Search + URL context grounding) → extract (JSON against the guide schema) → verify (re-read cited pages).
 */
const MODELS = [process.env.GEMINI_MODEL, "gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"].filter(Boolean) as string[];

export type AgentEvent =
  | { type: "phase"; phase: "research" | "extract" | "verify" | "save"; label: string }
  | { type: "search"; query: string }
  | { type: "results"; items: { title: string; url: string }[] }
  | { type: "fetch"; url: string }
  | { type: "fetched"; url: string; title?: string; ok: boolean }
  | { type: "thought"; text: string }
  | { type: "section"; name: string }
  | { type: "verdict"; claim: string; verdict: string; note: string }
  | { type: "verified"; checked: number; supported: number; downgraded: number; unchecked: number }
  | { type: "done"; guide: StoredGuide }
  | { type: "error"; message: string };

type Emit = (e: AgentEvent) => void;

interface Corpus {
  /** Real URLs the agent actually retrieved or was grounded on → title. */
  seen: Map<string, string>;
  /** Hostnames of grounding sources (search results come back as redirect links; we keep the host too). */
  hosts: Set<string>;
}

const norm = (u: string) => u.trim().replace(/[).,\]]+$/, "").replace(/#.*$/, "").replace(/\/$/, "");
const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};
const urlsIn = (text: string) => [...new Set([...text.matchAll(/https?:\/\/[^\s\]\)"'<>]+/g)].map((m) => norm(m[0])))];

function friendly(err: unknown): Error {
  if (err instanceof ApiError) {
    if (err.status === 429) return new Error("The free Gemini quota is used up for now. Try again in a minute, or browse the library meanwhile.");
    if (err.status === 401 || err.status === 403) return new Error("The Gemini API key was rejected. Check GEMINI_API_KEY.");
    return new Error(`Gemini API error (${err.status}). Please try again.`);
  }
  return err instanceof Error ? err : new Error("Something went wrong.");
}

/** Call with the first model that works (model names change; free-tier availability and quota vary per model). */
async function withModel<T>(fn: (model: string) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const m of MODELS) {
    try {
      return await fn(m);
    } catch (e) {
      last = e;
      // 404: model retired for this key. 429: free-tier quota is per model, so the next one may still have room.
      if (e instanceof ApiError && (e.status === 404 || e.status === 429)) continue;
      throw friendly(e);
    }
  }
  throw friendly(last);
}

/** Google Search grounding returns redirect links; resolve them to the real page URL. */
async function resolveRedirect(uri: string): Promise<string> {
  if (!/grounding-api-redirect/.test(uri)) return uri;
  try {
    const r = await fetch(uri, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(4000) });
    return r.headers.get("location") ?? uri;
  } catch {
    return uri;
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Collects sources from grounding metadata into the corpus; returns the resolved URL for each grounding chunk index. */
async function harvest(res: GenerateContentResponse | undefined, corpus: Corpus, emit: Emit): Promise<(string | undefined)[]> {
  const cand = res?.candidates?.[0];
  const gm = cand?.groundingMetadata;
  for (const q of gm?.webSearchQueries ?? []) emit({ type: "search", query: q });
  const raw = (gm?.groundingChunks ?? []).slice(0, 40).map((c) => c.web);
  const byIndex = await Promise.all(
    raw.map(async (w) => (w?.uri ? { title: w.title ?? "", url: norm(await resolveRedirect(w.uri)) } : undefined)),
  );
  const resolved = byIndex.filter((r): r is { title: string; url: string } => !!r);
  if (resolved.length) {
    for (const r of resolved) {
      if (r.title) corpus.hosts.add(r.title.replace(/^www\./, ""));
      if (!/grounding-api-redirect/.test(r.url)) {
        corpus.seen.set(r.url, r.title || r.url);
        corpus.hosts.add(hostOf(r.url));
      }
    }
    const unique = [...new Map(resolved.map((r) => [r.url, r])).values()];
    emit({ type: "results", items: unique.slice(0, 8).map((r) => ({ title: r.title || hostOf(r.url), url: r.url })) });
  }
  for (const m of cand?.urlContextMetadata?.urlMetadata ?? []) {
    if (!m.retrievedUrl) continue;
    const ok = m.urlRetrievalStatus === "URL_RETRIEVAL_STATUS_SUCCESS";
    emit({ type: "fetched", url: m.retrievedUrl, ok });
    if (ok) {
      corpus.seen.set(norm(m.retrievedUrl), m.retrievedUrl);
      corpus.hosts.add(hostOf(m.retrievedUrl));
    }
  }
  return byIndex.map((r) => (r && !/grounding-api-redirect/.test(r.url) ? r.url : undefined));
}

/**
 * Write source URLs into the dossier from grounding supports (each maps a text segment to the chunks backing it).
 * Asking the model to type URLs itself makes it skip searching, so citations come from metadata only.
 * Segment offsets are UTF-8 byte offsets.
 */
function cite(text: string, res: GenerateContentResponse | undefined, urls: (string | undefined)[]): string {
  const supports = res?.candidates?.[0]?.groundingMetadata?.groundingSupports ?? [];
  const bytes = Buffer.from(text, "utf8");
  const inserts = new Map<number, Set<string>>();
  for (const s of supports) {
    const end = s.segment?.endIndex;
    if (end == null || end > bytes.length) continue;
    const cited = (s.groundingChunkIndices ?? []).map((i) => urls[i]).filter((u): u is string => !!u);
    if (!cited.length) continue;
    const set = inserts.get(end) ?? new Set<string>();
    cited.forEach((u) => set.add(u));
    inserts.set(end, set);
  }
  if (!inserts.size) return text;
  const parts: Buffer[] = [];
  let at = 0;
  for (const end of [...inserts.keys()].sort((a, b) => a - b)) {
    parts.push(bytes.subarray(at, end), Buffer.from(" " + [...inserts.get(end)!].map((u) => `[${u}]`).join(" "), "utf8"));
    at = end;
  }
  parts.push(bytes.subarray(at));
  return Buffer.concat(parts).toString("utf8");
}

/** Stream a call, forwarding thought summaries; returns final text and the last chunk (which carries grounding metadata). */
async function streamCall(model: string, contents: string, config: GenerateContentConfig, emit: Emit, onText?: (all: string) => void) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const stream = await ai.models.generateContentStream({ model, contents, config });
  let text = "";
  let thought = "";
  let meta: GenerateContentResponse | undefined;
  const flush = (force = false) => {
    const t = thought.trim();
    if (t && (force || (t.length > 80 && /[.!?]\s*$/.test(thought)))) {
      // Thought summaries often start with a bold title line; keep it readable in the log.
      emit({ type: "thought", text: t.replace(/\*\*/g, "") });
      thought = "";
    }
  };
  for await (const chunk of stream) {
    const cand = chunk.candidates?.[0];
    if (cand?.groundingMetadata || cand?.urlContextMetadata) meta = chunk;
    for (const p of cand?.content?.parts ?? []) {
      if (!p.text) continue;
      if (p.thought) {
        thought += p.text;
        flush();
      } else {
        text += p.text;
        onText?.(text);
      }
    }
  }
  flush(true);
  return { text, meta };
}

/** Phase 1: research with Google Search + URL context grounding. */
async function research(app: string, emit: Emit, corpus: Corpus) {
  // The model occasionally answers from memory without searching; that gives nothing to verify against, so retry once.
  for (let attempt = 0; attempt < 2; attempt++) {
    const { text, meta } = await withModel((model) =>
      streamCall(
        model,
        `Investigate the OAuth app setup and approval path for: ${app}`,
        {
          systemInstruction: RESEARCH_SYSTEM(),
          tools: [{ googleSearch: {} }, { urlContext: {} }],
          thinkingConfig: { includeThoughts: true },
          temperature: 0.3,
        },
        emit,
      ),
    );
    const urls = await harvest(meta, corpus, emit);
    if (!text.trim()) throw new Error("Research produced no findings. Try a more specific app name or its website.");
    if (corpus.seen.size) return cite(text, meta, urls);
    emit({ type: "thought", text: "No live sources came back from that pass. Searching again so every claim can be checked." });
  }
  throw new Error("The research step didn't return any sources, so there is nothing to check claims against. Please try again.");
}

const SECTION_KEYS = ["useCases", "devLimits", "stages", "requirements", "gotchas", "blockers", "agentCan", "openQuestions"];
const SECTION_LABEL: Record<string, string> = {
  useCases: "Mapping use cases & scopes",
  devLimits: "Recording dev-mode limits",
  stages: "Laying out the route (stages & steps)",
  requirements: "Listing requirements",
  gotchas: "Collecting gotchas",
  blockers: "Writing 'when you get stuck'",
  agentCan: "Splitting agent vs. human work",
  openQuestions: "Noting open questions",
};

/** Models sometimes emit null for optional fields or wrap JSON in fences; normalise before validating. */
function parseLoose(text: string): unknown {
  const raw = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  const strip = (v: any): any =>
    Array.isArray(v)
      ? v.map(strip)
      : v && typeof v === "object"
        ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null).map(([k, x]) => [k, strip(x)]))
        : v;
  return strip(raw);
}

const guideJsonSchema = (() => {
  const s = z.toJSONSchema(Guide, { target: "draft-7" }) as Record<string, unknown>;
  delete s.$schema;
  return s;
})();

/** Phase 2: dossier → structured guide JSON. */
async function extract(app: string, dossier: string, corpus: Corpus, emit: Emit) {
  const allowed = [...new Set([...corpus.seen.keys(), ...urlsIn(dossier).filter((u) => corpus.hosts.has(hostOf(u)))])];
  const prompt = `App requested: ${app}\n\nAllowed source URLs:\n${allowed.map((u) => `- ${u}`).join("\n")}\n\n# Research dossier\n${dossier}`;
  const announced = new Set<string>();
  const onText = (all: string) => {
    for (const k of SECTION_KEYS)
      if (!announced.has(k) && all.includes(`"${k}"`)) {
        announced.add(k);
        emit({ type: "section", name: SECTION_LABEL[k] });
      }
  };
  const base: GenerateContentConfig = { systemInstruction: EXTRACT_SYSTEM(), responseMimeType: "application/json", temperature: 0.2, maxOutputTokens: 32000 };

  const run = async (contents: string) =>
    withModel(async (model) => {
      try {
        return await streamCall(model, contents, { ...base, responseJsonSchema: guideJsonSchema }, emit, onText);
      } catch (e) {
        // Some models reject large schemas; fall back to plain JSON mode with the schema in the prompt.
        if (e instanceof ApiError && e.status === 400) {
          return streamCall(model, `${contents}\n\n# Output JSON schema\n${JSON.stringify(guideJsonSchema)}`, base, emit, onText);
        }
        throw e;
      }
    });

  let { text } = await run(prompt);
  for (let attempt = 0; attempt < 2; attempt++) {
    let problem: string;
    try {
      const parsed = Guide.safeParse(parseLoose(text));
      if (parsed.success) return parsed.data;
      problem = parsed.error.issues.slice(0, 15).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
    } catch {
      problem = "Output was not valid JSON.";
    }
    if (attempt === 1) break;
    emit({ type: "thought", text: "The draft didn't match the guide format; repairing it." });
    ({ text } = await run(`${prompt}\n\n# Your previous output\n${text.slice(0, 60000)}\n\n# Fix these problems and return the full corrected JSON\n${problem}`));
  }
  throw new Error("The agent's guide didn't match the format after a repair attempt. Please try again.");
}

const VerdictList = z.object({
  verdicts: z.array(z.object({ id: z.coerce.number(), verdict: z.enum(["supported", "contradicted", "not_found"]), note: z.string().default("") })),
});

/** Phase 3: re-open the cited pages and check each claim against them. Downgrade what fails. */
async function verify(guide: Guide, corpus: Corpus, emit: Emit) {
  type Ref = { text: string; urls: string[]; set: (e: Claim["evidence"], note: string) => void };
  const refs: Ref[] = [];
  const add = (text: string, sources: { url: string }[] | undefined, set: Ref["set"]) => {
    if (sources?.length) refs.push({ text, urls: sources.map((s) => norm(s.url)), set });
  };
  guide.devLimits.forEach((c) => add(c.text, c.sources, (e, n) => ((c.evidence = e), (c.note = n))));
  guide.gotchas.forEach((c) => add(c.text, c.sources, (e, n) => ((c.evidence = e), (c.note = n))));
  guide.blockers.forEach((b) => add(`${b.symptom}: ${b.cause}. Fix: ${b.fix}`, b.sources, (e) => (b.evidence = e)));
  guide.stages.forEach((s) => s.steps.forEach((st) => add(st.text + (st.detail ? ` (${st.detail})` : ""), st.sources, (e) => (st.evidence = e))));

  let supported = 0;
  let downgraded = 0;
  let unchecked = 0;
  const toCheck: { id: number; ref: Ref }[] = [];

  refs.forEach((ref, id) => {
    const known = ref.urls.some((u) => corpus.seen.has(u) || corpus.hosts.has(hostOf(u)));
    if (!known) {
      ref.set("unverified", "Cited URL was never retrieved during research.");
      downgraded++;
      emit({ type: "verdict", claim: ref.text, verdict: "downgraded", note: "Source URL not seen during research" });
      return;
    }
    toCheck.push({ id, ref });
  });

  // URL context reads at most ~20 pages per request: check the claims whose sources fit, in order.
  const urls: string[] = [];
  const batch = toCheck.filter((c) => {
    const extra = c.ref.urls.filter((u) => !urls.includes(u));
    if (urls.length + extra.length > 20) return false;
    urls.push(...extra);
    return true;
  });
  unchecked += toCheck.length - batch.length;

  if (batch.length) {
    emit({ type: "thought", text: `Re-opening ${urls.length} cited pages to check ${batch.length} claims.` });
    const prompt =
      `${VERIFY_SYSTEM}\n\nOpen each cited URL with the URL context tool and judge the claims ONLY against what those pages say.\n` +
      `Return JSON only: {"verdicts":[{"id":number,"verdict":"supported"|"contradicted"|"not_found","note":string}]}\n\n` +
      batch.map((c) => `## Claim ${c.id}\n${c.ref.text}\nCited: ${c.ref.urls.join(" , ")}`).join("\n\n");
    try {
      const { text, meta } = await withModel((model) =>
        streamCall(model, prompt, { tools: [{ urlContext: {} }], temperature: 0 }, emit),
      );
      await harvest(meta, corpus, emit);
      const parsed = VerdictList.safeParse(parseLoose(text));
      const verdicts = parsed.success ? parsed.data.verdicts : [];
      for (const c of batch) {
        const v = verdicts.find((x) => x.id === c.id);
        if (!v) {
          unchecked++;
          continue;
        }
        if (v.verdict === "supported") supported++;
        else {
          downgraded++;
          c.ref.set("unverified", `Verifier: ${v.note}`);
        }
        emit({ type: "verdict", claim: c.ref.text, verdict: v.verdict, note: v.note });
      }
    } catch (e) {
      // Verification is best-effort on the free tier; say so instead of failing the whole guide.
      unchecked += batch.length;
      emit({ type: "thought", text: `Verification pass could not finish (${friendly(e).message}). Claims stay labelled as written.` });
    }
  }
  const result = { checked: refs.length, supported, downgraded, unchecked };
  emit({ type: "verified", ...result });
  return result;
}

export async function investigate(app: string, emit: Emit): Promise<StoredGuide> {
  const corpus: Corpus = { seen: new Map(), hosts: new Set() };

  emit({ type: "phase", phase: "research", label: `Finding the developer portal and docs for ${app}` });
  const dossier = await research(app, emit, corpus);

  emit({ type: "phase", phase: "extract", label: "Writing the guide" });
  const guide = await extract(app, dossier, corpus, emit);

  emit({ type: "phase", phase: "verify", label: "Checking every claim against its source" });
  const v = await verify(guide, corpus, emit);

  return {
    ...guide,
    verification: {
      origin: "agent",
      checkedBy: "Clearance agent on Gemini (research → extract → verify)",
      claimsChecked: v.checked,
      claimsSupported: v.supported,
      claimsDowngraded: v.downgraded,
      tested: [],
      corrections: [],
    },
  };
}
