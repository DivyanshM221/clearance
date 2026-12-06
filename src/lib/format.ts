import type { Archetype, Evidence, StoredGuide, Timeline, UseCase, Who } from "@/lib/schema";

export type Scene = "midday" | "golden" | "overcast" | "night";

export const sceneFor = (difficulty: number): Scene =>
  difficulty <= 2 ? "midday" : difficulty === 3 ? "golden" : difficulty === 4 ? "overcast" : "night";

export const SCENE_COPY: Record<Scene, string> = {
  midday: "Clear skies",
  golden: "Some waiting ahead",
  overcast: "Heavy weather",
  night: "Gated route",
};

export const DIFFICULTY: Record<number, { label: string; tone: string }> = {
  1: { label: "Instant", tone: "text-ev-tested" },
  2: { label: "Easy", tone: "text-ev-tested" },
  3: { label: "Review needed", tone: "text-ev-community" },
  4: { label: "Hard", tone: "text-rust" },
  5: { label: "Gated", tone: "text-rust" },
};

export const ARCHETYPE: Record<Archetype, { label: string; icon: string; blurb: string }> = {
  instant: { label: "Instant", icon: "⚡", blurb: "Create the app and any user can connect." },
  capped: { label: "Capped until approved", icon: "🧢", blurb: "Works, but limited by users, installs or connections until approved or listed." },
  review: { label: "Review required", icon: "🔍", blurb: "A provider review is mandatory before the public can connect." },
  scope: { label: "Scope-dependent", icon: "🎚️", blurb: "Easy for basic scopes, heavy for sensitive ones." },
  business: { label: "Business-gated", icon: "🏢", blurb: "Needs a legal entity, partner programme, size threshold or payment." },
  "ai-policy": { label: "AI-policy risk", icon: "🤖", blurb: "Terms or rate limits that specifically affect AI agents." },
};

export const EVIDENCE: Record<Evidence, { label: string; short: string; color: string; blurb: string }> = {
  tested: { label: "Tested", short: "Tested", color: "var(--color-ev-tested)", blurb: "We did this ourselves and recorded the result." },
  official: { label: "Official source", short: "Official", color: "var(--color-ev-official)", blurb: "Stated in the provider's own docs, policy or blog." },
  community: { label: "Community report", short: "Community", color: "var(--color-ev-community)", blurb: "Reported by developers on forums, Reddit, HN or third-party blogs." },
  inferred: { label: "Inferred", short: "Inferred", color: "var(--color-ev-inferred)", blurb: "Our reasoning from the sources, not stated directly." },
  unverified: { label: "Unverified", short: "Unverified", color: "var(--color-ev-unverified)", blurb: "Could not be confirmed against a source. Treat with caution." },
};

export const WHO: Record<Who, { label: string; icon: string }> = {
  agent: { label: "Agent can do this", icon: "✦" },
  you: { label: "You do this", icon: "●" },
  both: { label: "Agent drafts, you finish", icon: "◐" },
};

export const defaultUseCase = (g: StoredGuide): UseCase =>
  g.useCases.find((u) => u.id === g.defaultUseCase) ?? g.useCases[0];

export const maxDifficulty = (g: StoredGuide) => Math.max(...g.useCases.map((u) => u.difficulty));

export const fmtWait = (t: Timeline) => (t.waitDaysMax === 0 ? "No wait" : t.wait);

/** Compact label for a departures board cell, e.g. "15 min" or "2–6 wks". */
export const boardTime = (t: Timeline) => {
  if (t.waitDaysMax === 0) return t.handsOn;
  if (t.waitDaysMax >= 365) return "Indefinite";
  const f = (d: number) => (d < 14 ? `${d}d` : `${Math.round(d / 7)}w`);
  return t.waitDaysMin === t.waitDaysMax ? f(t.waitDaysMax) : `${f(t.waitDaysMin)}–${f(t.waitDaysMax)}`;
};

export const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

export const favicon = (site: string) => `https://www.google.com/s2/favicons?domain=${host(site)}&sz=64`;

export function guideToMarkdown(g: StoredGuide, origin = ""): string {
  const L: string[] = [];
  const src = (s?: { title: string; url: string }[]) => (s?.length ? ` (${s.map((x) => `[${x.title}](${x.url})`).join(", ")})` : "");
  L.push(`# ${g.appName}: OAuth app setup & approval guide`, "");
  L.push(`> ${g.headline}`, "");
  L.push(`Last checked ${g.lastChecked} · ${g.verification.origin === "verified" ? "Hand-verified" : "Agent-generated"} · ${origin}/guides/${g.slug}`, "");
  L.push(g.summary, "");
  L.push(`**Developer portal:** ${g.developerPortal}`, "");
  L.push(`**Composio managed auth:** ${g.composio.managedAuth}. ${g.composio.note}`, "");
  L.push("## Timelines by use case", "", "| Use case | Scopes | First connection | Production (any user) | Cost |", "|---|---|---|---|---|");
  for (const u of g.useCases)
    L.push(`| ${u.label} (${u.tier}) | ${u.scopes.map((s) => `\`${s}\``).join(" ")} | ${u.firstConnection.handsOn}, wait: ${u.firstConnection.wait} | ${u.production.handsOn} hands-on, wait: ${u.production.wait} | ${u.production.cost ?? "-"} |`);
  L.push("", "## Before approval (dev-mode limits)", "");
  for (const c of g.devLimits) L.push(`- ${c.text} _[${c.evidence}]_${src(c.sources)}`);
  L.push("", "## The route", "");
  for (const s of g.stages) {
    const applies = s.appliesTo.length ? ` _(only for: ${s.appliesTo.map((id) => g.useCases.find((u) => u.id === id)?.label ?? id).join(", ")})_` : "";
    L.push(`### ${s.title} (${s.duration})${applies}`, "");
    s.steps.forEach((st, i) => L.push(`${i + 1}. ${st.who === "agent" ? "🤖" : st.who === "both" ? "🤝" : "🧑"} ${st.text}${st.detail ? ` ${st.detail}` : ""}${st.link ? ` [link](${st.link})` : ""}`));
    L.push("", `**Done when:** ${s.exit}`, "");
  }
  L.push("## Requirements checklist", "");
  for (const r of g.requirements) L.push(`- [ ] ${r.label}${r.detail ? `: ${r.detail}` : ""} (${r.who})`);
  L.push("", "## Gotchas", "");
  for (const c of g.gotchas) L.push(`- ${c.text} _[${c.evidence}]_${src(c.sources)}`);
  L.push("", "## When you get stuck", "");
  for (const b of g.blockers) L.push(`- **${b.symptom}**: ${b.cause}. **Fix:** ${b.fix}${b.escalation ? ` **Escalate:** ${b.escalation}` : ""}${src(b.sources)}`);
  L.push("", "## What an agent can do for you", "", ...g.agentCan.map((x) => `- ${x}`));
  L.push("", "## What only you can do", "", ...g.youMust.map((x) => `- ${x}`));
  if (g.openQuestions.length) {
    L.push("", "## Still uncertain", "");
    for (const q of g.openQuestions) L.push(`- **${q.question}** ${q.why} Ask: ${q.askWho}.`);
  }
  L.push("", "---", `Evidence labels: tested · official · community · inferred · unverified. Generated by Clearance.`);
  return L.join("\n");
}
