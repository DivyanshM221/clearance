import { investigate, type AgentEvent } from "@/lib/agent/investigate";
import { getGuide, matchLibrary, saveGuide, slugify } from "@/lib/store";

export const maxDuration = 300;

// Naive per-instance rate limit so a public demo link can't drain the API budget.
const hits = new Map<string, number[]>();
const LIMIT = Number(process.env.INVESTIGATE_LIMIT_PER_HOUR ?? 6);

export async function POST(req: Request) {
  const { app, force } = (await req.json().catch(() => ({}))) as { app?: string; force?: boolean };
  const query = (app ?? "").trim().slice(0, 120);
  if (!query) return Response.json({ error: "Tell us which app to investigate." }, { status: 400 });

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: AgentEvent | { type: "cached"; slug: string }) =>
        controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      try {
        const lib = matchLibrary(query);
        const existing = lib ?? (!force ? await getGuide(slugify(query)) : null);
        if (existing && !force) {
          send({ type: "cached", slug: existing.slug });
          return;
        }
        if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not configured on the server. Add a free key from Google AI Studio.");
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
        const now = Date.now();
        const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
        if (recent.length >= LIMIT) throw new Error("Rate limit reached for this hour. Try a guide from the library meanwhile.");
        hits.set(ip, [...recent, now]);

        const guide = await investigate(query, send);
        send({ type: "phase", phase: "save", label: "Publishing your shareable guide" });
        await saveGuide(guide);
        send({ type: "done", guide });
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : "Something went wrong." });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
