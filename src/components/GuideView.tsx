"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ARCHETYPE_ICON } from "@/components/ArchetypeCards";
import { CountUp, Reveal, RouteRail, ScrollProgress } from "@/components/motion";
import { Check, Copy, Download, ExternalLink, Link2, Mail } from "lucide-react";
import type { StoredGuide, Timeline } from "@/lib/schema";
import { ARCHETYPE, DIFFICULTY, EVIDENCE, SCENE_COPY, WHO, defaultUseCase, favicon, guideToMarkdown, host, sceneFor } from "@/lib/format";
import { EvidenceBadge, EvidenceProvider } from "@/components/Evidence";
import { Nav } from "@/components/Nav";

const applies = (ids: string[], uc: string) => ids.length === 0 || ids.includes(uc);

export function GuideView({ guide: g }: { guide: StoredGuide }) {
  const [ucId, setUcId] = useState(defaultUseCase(g).id);
  const uc = g.useCases.find((u) => u.id === ucId) ?? g.useCases[0];
  const scene = sceneFor(uc.difficulty);
  const stages = g.stages.filter((s) => applies(s.appliesTo, uc.id));
  const reqs = g.requirements.filter((r) => applies(r.appliesTo, uc.id));
  const allSources = useMemo(() => {
    const m = new Map<string, string>();
    const add = (s?: { url: string; title: string }[]) => s?.forEach((x) => m.set(x.url, x.title));
    [...g.devLimits, ...g.gotchas].forEach((c) => add(c.sources));
    g.blockers.forEach((b) => add(b.sources));
    g.stages.forEach((s) => s.steps.forEach((st) => add(st.sources)));
    return [...m.entries()];
  }, [g]);
  const evidenceCounts = useMemo(() => {
    const c: Record<string, number> = {};
    const add = (e?: string) => e && (c[e] = (c[e] ?? 0) + 1);
    [...g.devLimits, ...g.gotchas].forEach((x) => add(x.evidence));
    g.blockers.forEach((b) => add(b.evidence));
    g.stages.forEach((s) => s.steps.forEach((st) => add(st.evidence)));
    return c;
  }, [g]);

  const sections = [
    ["route", "The route"],
    ["limits", "Before approval"],
    ["requirements", "Requirements"],
    ["gotchas", "Gotchas"],
    ["stuck", "When you get stuck"],
    ["split", "Agent vs you"],
    ...(g.openQuestions.length ? [["uncertain", "Still uncertain"]] : []),
    ["receipts", "Receipts"],
  ];

  return (
    <EvidenceProvider>
      <ScrollProgress />
      {/* HEADER: the view outside reflects how hard the journey is */}
      <section className="relative isolate overflow-hidden bg-carriage text-white">
        <AnimatePresence initial={false}>
          <motion.div key={scene} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            <Image src={`/scenes/sky-${scene}.png`} alt="" fill priority sizes="100vw" className="animate-drift object-cover object-center" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-paper" />
        <Nav />
        <div className="relative z-10 mx-auto max-w-6xl px-6 pb-10 pt-14 sm:px-8 sm:pt-20">
          <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
            <Link href="/guides" className="glass rounded-full px-3 py-1">← Departures</Link>
            <span className="glass rounded-full px-3 py-1">{g.category}</span>
            <span className="glass rounded-full px-3 py-1">{SCENE_COPY[scene]}</span>
            <span className={`rounded-full px-3 py-1 ${g.verification.origin === "verified" ? "bg-white text-ink" : "bg-brass text-ink"}`}>
              {g.verification.origin === "verified" ? "Hand-verified" : "Agent-generated · auto-checked"}
            </span>
          </div>
          <div className="animate-rise mt-6 flex items-center gap-4 [animation-delay:60ms]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={favicon(g.website)} alt="" className="h-12 w-12 rounded-2xl bg-white p-2 shadow" />
            <h1 className="font-serif text-[48px] leading-[0.95] tracking-tight drop-shadow sm:text-[68px]">{g.appName}</h1>
          </div>
          <p className="animate-rise mt-5 max-w-3xl font-serif text-[26px] italic leading-snug text-white drop-shadow [animation-delay:160ms] sm:text-[30px]">{g.headline}</p>
          <div className="animate-rise mt-5 flex flex-wrap gap-2 [animation-delay:260ms]">
            {g.archetypes.map((a) => (
              <span key={a} className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px]" title={ARCHETYPE[a].blurb}>
                <ArchIcon a={a} /> {ARCHETYPE[a].label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* USE-CASE PICKER + TICKET */}
        <section className="card relative z-10 -mt-2 p-5 sm:p-7">
          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-brass">What does your agent need to do?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.useCases.map((u) => (
              <button
                key={u.id}
                onClick={() => setUcId(u.id)}
                className={`rounded-full border px-4 py-2 text-[13.5px] transition ${u.id === ucId ? "border-ink bg-ink text-paper" : "border-line bg-white hover:border-ink/40"}`}
              >
                {u.label}
                <span className={`ml-2 text-[11.5px] ${u.id === ucId ? "text-paper/60" : DIFFICULTY[u.difficulty]?.tone}`}>{DIFFICULTY[u.difficulty]?.label}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={uc.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
              <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-ink-2"><Rich t={uc.summary} /></p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
                <span className="rounded-full bg-paper-2 px-2.5 py-1 font-medium">{uc.tier}</span>
                {uc.scopes.map((s) => (
                  <code key={s} className="rounded-md bg-paper-2 px-2 py-1 font-mono text-[11.5px] text-ink-2">{s}</code>
                ))}
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Ticket label="First connection" sub="You and your test users" t={uc.firstConnection} />
                <Ticket label="Production" sub="Any user, no warnings or caps" t={uc.production} accent />
              </div>
              <Journey first={uc.firstConnection} prod={uc.production} />
            </motion.div>
          </AnimatePresence>
        </section>

        <div className="mt-10 grid gap-10 pb-24 lg:grid-cols-[200px_1fr_260px]">
          {/* TOC */}
          <nav className="sticky top-6 hidden h-fit space-y-1 text-[13px] lg:block">
            {sections.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="block rounded-lg px-3 py-1.5 text-ink-2 transition hover:bg-white hover:text-ink">
                {label}
              </a>
            ))}
          </nav>

          <article className="min-w-0 space-y-16">
            <p className="text-[15.5px] leading-relaxed text-ink-2">{g.summary}</p>

            {/* ROUTE */}
            <Section id="route" kicker="Stations along the way" title="The route">
              <RouteRail>
                {stages.map((s, i) => (
                  <li key={s.id} className="relative">
                    <span className={`absolute -left-12 top-6 z-[5] flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-semibold ${s.kind === "review" ? "border-rust bg-rust text-white" : "border-ink bg-paper"}`}>
                      {i + 1}
                    </span>
                    <Reveal y={16}>
                    <div className="card p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-[26px] leading-tight">{s.title}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-[12px] ${s.kind === "review" ? "bg-rust/10 text-rust" : "bg-paper-2 text-ink-2"}`}>{s.duration}</span>
                      </div>
                      <ul className="mt-4 space-y-3">
                        {s.steps.map((st, j) => (
                          <li key={j} className="flex gap-3 text-[14.5px] leading-relaxed">
                            <WhoTag who={st.who} />
                            <div className="min-w-0 flex-1">
                              <span><Rich t={st.text} /></span>{" "}
                              {st.link && (
                                <a href={st.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-[12.5px] text-ev-official underline-offset-2 hover:underline">
                                  {host(st.link)} <ExternalLink className="h-3 w-3" />
                                </a>
                              )}{" "}
                              <EvidenceBadge text={st.text} evidence={st.evidence} sources={st.sources} />
                              {st.detail && <p className="mt-1 text-[13.5px] text-ink-2"><Rich t={st.detail} /></p>}
                            </div>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 border-t border-line pt-3 text-[13px] text-ink-2">
                        <span className="font-medium text-ink">Done when:</span> {s.exit}
                      </p>
                    </div>
                    </Reveal>
                  </li>
                ))}
                <li className="relative">
                  <span className="absolute -left-12 top-0.5 z-[5] flex h-6 w-6 items-center justify-center rounded-full bg-ev-tested text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <p className="font-serif text-[22px]">Arrived: any user can connect.</p>
                </li>
              </RouteRail>
            </Section>

            <Section id="limits" kicker="What works before approval" title="Before approval">
              <ClaimList claims={g.devLimits} />
            </Section>

            <Section id="requirements" kicker="Pack before you go" title="Requirements">
              <Checklist items={reqs.map((r) => ({ label: r.label, detail: r.detail, who: r.who }))} storageKey={`req:${g.slug}:${uc.id}`} />
            </Section>

            <Section id="gotchas" kicker="Nuances that change the plan" title="Gotchas">
              <ClaimList claims={g.gotchas} />
            </Section>

            <Section id="stuck" kicker="Signal problems" title="When you get stuck">
              <div className="space-y-3">
                {g.blockers.map((b, i) => (
                  <details key={i} className="card group p-5 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex cursor-pointer items-start justify-between gap-3">
                      <span className="font-mono text-[13.5px] text-rust">{b.symptom.replace(/`/g, "")}</span>
                      <span className="text-ink-3 transition group-open:rotate-45">+</span>
                    </summary>
                    <div className="mt-3 space-y-2 text-[14.5px] leading-relaxed">
                      <p><span className="font-medium">Why:</span> <span className="text-ink-2"><Rich t={b.cause} /></span></p>
                      <p><span className="font-medium">Fix:</span> <span className="text-ink-2"><Rich t={b.fix} /></span></p>
                      {b.escalation && <p><span className="font-medium">Escalate:</span> <span className="text-ink-2">{b.escalation}</span></p>}
                      <EvidenceBadge text={`${b.symptom}: ${b.fix}`} evidence={b.evidence} sources={b.sources} />
                    </div>
                  </details>
                ))}
              </div>
            </Section>

            <Section id="split" kicker="Who drives which leg" title="Agent vs you">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[22px] bg-carriage p-6 text-paper">
                  <p className="font-serif text-[24px]">✦ An agent can</p>
                  <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-paper/85">
                    {g.agentCan.map((x, i) => <li key={i}>· <Rich t={x} /></li>)}
                  </ul>
                </div>
                <div className="card p-6">
                  <p className="font-serif text-[24px]">● Only you can</p>
                  <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-ink-2">
                    {g.youMust.map((x, i) => <li key={i}>· <Rich t={x} /></li>)}
                  </ul>
                </div>
              </div>
            </Section>

            {g.openQuestions.length > 0 && (
              <Section id="uncertain" kicker="What we couldn't confirm" title="Still uncertain">
                <div className="space-y-3">
                  {g.openQuestions.map((q, i) => (
                    <div key={i} className="card p-5">
                      <p className="text-[15px] font-medium">{q.question}</p>
                      <p className="mt-1 text-[13.5px] text-ink-2">{q.why}</p>
                      <div className="mt-3 rounded-xl bg-paper-2 p-3">
                        <div className="mb-1.5 flex items-center justify-between text-[12px] text-ink-3">
                          <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Ask: {q.askWho}</span>
                          <CopyButton text={q.emailTemplate} label="Copy email" />
                        </div>
                        <p className="whitespace-pre-wrap text-[13px] text-ink-2">{q.emailTemplate}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            <Section id="receipts" kicker="How we know" title="Receipts">
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat n={g.verification.claimsChecked} label="claims checked" />
                <Stat n={g.verification.claimsSupported} label="supported by source" />
                <Stat n={g.verification.claimsDowngraded} label="downgraded / corrected" />
              </div>
              {g.verification.tested.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.18em] text-ev-tested">Tested hands-on</p>
                  <ul className="space-y-2">
                    {g.verification.tested.map((t, i) => (
                      <li key={i} className="card flex items-start gap-4 p-4 text-[14px]">
                        <p className="flex-1"><b>{t.step}</b>: <span className="text-ink-2">{t.result}</span> <span className="text-ink-3">({t.date})</span></p>
                        {t.screenshot && (
                          <a href={t.screenshot} target="_blank" rel="noreferrer" className="shrink-0 overflow-hidden rounded-lg border border-line transition hover:border-ink/30" title="Open screenshot">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={t.screenshot} alt={`Screenshot: ${t.step}`} className="h-16 w-28 object-cover object-top" />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {g.verification.corrections.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.18em] text-rust">What we corrected</p>
                  <ul className="space-y-2">
                    {g.verification.corrections.map((c, i) => (
                      <li key={i} className="card p-4 text-[14px] leading-relaxed">
                        <p className="text-ink-3 line-through decoration-rust/60">{c.before}</p>
                        <p className="mt-1">{c.after}</p>
                        <p className="mt-1 text-[12.5px] text-ink-2">{c.why}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mt-6">
                <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.18em] text-ink-3">Sources ({allSources.length})</p>
                <ul className="grid gap-1.5 text-[13px] sm:grid-cols-2">
                  {allSources.map(([url, title]) => (
                    <li key={url} className="truncate">
                      <a href={url} target="_blank" rel="noreferrer" className="text-ink-2 underline-offset-2 hover:text-ink hover:underline">{title}</a>
                      <span className="text-ink-3"> · {host(url)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Section>
          </article>

          {/* SIDEBAR */}
          <aside className="h-fit space-y-4 lg:sticky lg:top-6">
            <div className="card p-5">
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-brass">Composio managed auth</p>
              <p className="mt-2 font-serif text-[24px] leading-tight">
                {g.composio.managedAuth === "yes" ? "Start without your own app" : g.composio.managedAuth === "no" ? "Bring your own app" : "Check your dashboard"}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-2"><Rich t={g.composio.note} /></p>
            </div>
            <div className="card space-y-2 p-5">
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-brass">Share this guide</p>
              <CopyButton text={typeof window !== "undefined" ? window.location.href : ""} label="Copy link" icon={<Link2 className="h-4 w-4" />} block />
              <CopyButton text={guideToMarkdown(g, typeof window !== "undefined" ? window.location.origin : "")} label="Copy as Markdown" block />
              <a href={`/guides/${g.slug}/md`} className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13px] transition hover:border-ink/40">
                <Download className="h-4 w-4" /> Download .md
              </a>
              <a href={g.developerPortal} target="_blank" rel="noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] text-paper">
                Open developer portal <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="card p-5">
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-brass">Evidence on this page</p>
              <ul className="mt-3 space-y-1.5 text-[13px]">
                {Object.entries(EVIDENCE).map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: v.color }} />{v.label}</span>
                    <span className="text-ink-3">{evidenceCounts[k] ?? 0}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] text-ink-3">Last checked {g.lastChecked}. Click any badge to see its sources.</p>
            </div>
          </aside>
        </div>
      </div>
    </EvidenceProvider>
  );
}

function ArchIcon({ a }: { a: keyof typeof ARCHETYPE_ICON }) {
  const I = ARCHETYPE_ICON[a];
  return <I className="h-3.5 w-3.5" />;
}

function Section({ id, kicker, title, children }: { id: string; kicker: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6">
      <Reveal y={14}>
        <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-brass">{kicker}</p>
        <h2 className="mb-5 mt-1 font-serif text-[40px] leading-none tracking-tight">{title}</h2>
      </Reveal>
      {children}
    </section>
  );
}

function Ticket({ label, sub, t, accent }: { label: string; sub: string; t: Timeline; accent?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-[20px] border p-5 ${accent ? "border-carriage bg-carriage text-paper" : "border-line bg-white"}`}>
      <div className="flex items-baseline justify-between">
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] opacity-70">{label}</p>
        <p className="text-[12px] opacity-60">{sub}</p>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider opacity-60">Hands-on</p>
          <p className={`mt-0.5 font-serif leading-tight ${t.handsOn.length > 16 ? "text-[17px]" : "text-[24px]"}`}>{t.handsOn}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider opacity-60">Waiting</p>
          <p className={`mt-0.5 font-serif leading-tight ${t.wait.length > 16 ? "text-[17px]" : "text-[24px]"}`}>{t.waitDaysMax === 0 ? "None" : t.wait}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider opacity-60">Cost</p>
          <p className={`mt-0.5 font-serif leading-tight ${(t.cost ?? "").length > 16 ? "text-[17px]" : "text-[24px]"}`}>{t.cost ?? "$0"}</p>
        </div>
      </div>
      <span className={`absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full ${accent ? "bg-white" : "bg-paper"}`} />
    </div>
  );
}

/** Log-scale journey bar: where the time actually goes. */
function Journey({ first, prod }: { first: Timeline; prod: Timeline }) {
  const marks = [0, 1, 7, 30, 90, 365];
  const pos = (d: number) => Math.round((Math.log10(Math.min(d, 365) + 1) / Math.log10(366)) * 1000) / 10;
  const a = pos(prod.waitDaysMin);
  const b = pos(prod.waitDaysMax);
  return (
    <div className="mt-6">
      <div className="relative h-10">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_10px,transparent_10px_16px)] opacity-20" />
        <motion.div
          className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-gradient-to-r from-brass to-rust"
          style={{ left: `${a}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(b - a, 1.5)}%` }}
          transition={{ duration: 1.1, delay: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
        />
        <motion.span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-ev-tested shadow"
          initial={{ left: "0%" }}
          animate={{ left: `${pos(first.waitDaysMax)}%` }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          title="First connection"
        />
        <motion.span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-carriage shadow"
          initial={{ left: `${a}%` }}
          animate={{ left: `${b}%` }}
          transition={{ duration: 1.1, delay: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          title="Production"
        />
      </div>
      <div className="relative h-4 text-[11px] text-ink-3">
        {marks.map((m) => (
          <span key={m} className="absolute -translate-x-1/2" style={{ left: `${pos(m)}%` }}>
            {m === 0 ? "today" : m === 1 ? "1 day" : m === 7 ? "1 wk" : m === 30 ? "1 mo" : m === 90 ? "3 mo" : "1 yr+"}
          </span>
        ))}
      </div>
      <p className="mt-3 text-[12.5px] text-ink-3">
        <span className="mr-3 inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-ev-tested" /> first connection</span>
        <span className="mr-3 inline-flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-full bg-gradient-to-r from-brass to-rust" /> likely waiting window for production</span>
      </p>
    </div>
  );
}

function ClaimList({ claims }: { claims: StoredGuide["gotchas"] }) {
  return (
    <ul className="space-y-2.5">
      {claims.map((c, i) => (
        <li key={i} className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="text-[14.5px] leading-relaxed">
            <Rich t={c.text} />
            {c.note && <p className="mt-1 text-[12.5px] text-ink-3"><Rich t={c.note} /></p>}
          </div>
          <EvidenceBadge text={c.text} evidence={c.evidence} sources={c.sources} note={c.note} />
        </li>
      ))}
    </ul>
  );
}

function WhoTag({ who }: { who: "agent" | "you" | "both" }) {
  const cls = who === "agent" ? "bg-carriage text-brass-2" : who === "both" ? "bg-brass/20 text-ink" : "bg-paper-2 text-ink-2";
  return (
    <span title={WHO[who].label} className={`mt-0.5 inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-medium ${cls}`}>
      {WHO[who].icon} {who === "agent" ? "Agent" : who === "both" ? "Both" : "You"}
    </span>
  );
}

function Checklist({ items, storageKey }: { items: { label: string; detail?: string; who: "agent" | "you" | "both" }[]; storageKey: string }) {
  const [done, setDone] = useState<Record<number, boolean>>({});
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount
      setDone(JSON.parse(localStorage.getItem(storageKey) ?? "{}"));
    } catch {
      setDone({});
    }
  }, [storageKey]);
  const toggle = (i: number) => {
    const next = { ...done, [i]: !done[i] };
    setDone(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };
  return (
    <ul className="card divide-y divide-line">
      {items.map((r, i) => (
        <li key={i}>
          <button onClick={() => toggle(i)} className="flex w-full items-start gap-3 p-4 text-left">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${done[i] ? "border-ev-tested bg-ev-tested text-white" : "border-ink/25 bg-white"}`}>
              {done[i] && <Check className="h-3.5 w-3.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`text-[14.5px] ${done[i] ? "text-ink-3 line-through" : ""}`}><Rich t={r.label} /></span>
              {r.detail && <span className="mt-0.5 block text-[13px] text-ink-2"><Rich t={r.detail} /></span>}
            </span>
            <WhoTag who={r.who} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className="card p-5">
      <p className="font-serif text-[44px] leading-none"><CountUp to={n} /></p>
      <p className="mt-1 text-[13px] text-ink-2">{label}</p>
    </div>
  );
}

function CopyButton({ text, label, icon, block }: { text: string; label: string; icon?: React.ReactNode; block?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text || window.location.href);
        setOk(true);
        setTimeout(() => setOk(false), 1600);
      }}
      className={`${block ? "flex w-full justify-center rounded-full border border-line bg-white px-4 py-2 text-[13px]" : "inline-flex text-[12px]"} items-center gap-1.5 transition hover:border-ink/40`}
    >
      {ok ? <Check className="h-4 w-4 text-ev-tested" /> : icon ?? <Copy className="h-3.5 w-3.5" />}
      {ok ? "Copied" : label}
    </button>
  );
}

/** Renders `inline code` from guide text. */
function Rich({ t }: { t: string }) {
  const parts = t.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("`") && p.endsWith("`") && p.length > 2 ? (
          <code key={i} className="rounded bg-paper-2 px-1 py-0.5 font-mono text-[0.86em] text-ink">{p.slice(1, -1)}</code>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}
