import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { library } from "@/data/guides";
import { EVIDENCE } from "@/lib/format";
import type { Evidence } from "@/lib/schema";

const EVIDENCE_ORDER: Evidence[] = ["tested", "official", "community", "inferred", "unverified"];
import { CountUp, Reveal } from "@/components/motion";

export const metadata: Metadata = { title: "How we know" };

export default function HowWeKnow() {
  const totals = library.reduce(
    (a, g) => ({
      checked: a.checked + g.verification.claimsChecked,
      supported: a.supported + g.verification.claimsSupported,
      downgraded: a.downgraded + g.verification.claimsDowngraded,
      corrections: a.corrections + g.verification.corrections.length,
      tested: a.tested + g.verification.tested.length,
    }),
    { checked: 0, supported: 0, downgraded: 0, corrections: 0, tested: 0 },
  );
  // How often each evidence label is used across every claim, step and blocker in the library.
  const counts = Object.fromEntries(EVIDENCE_ORDER.map((k) => [k, 0])) as Record<Evidence, number>;
  for (const g of library) {
    const all = [...g.devLimits, ...g.gotchas, ...g.blockers, ...g.stages.flatMap((st) => st.steps)];
    for (const c of all) if (c.evidence) counts[c.evidence]++;
  }
  const maxCount = Math.max(1, ...Object.values(counts));
  return (
    <main className="flex-1">
      <section className="relative isolate overflow-hidden">
        <Image src="/scenes/sky-midday.png" alt="" fill priority sizes="100vw" className="animate-drift object-cover" />
        <div className="sunbeam pointer-events-none absolute inset-0 opacity-60 mix-blend-soft-light" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 to-paper" />
        <Nav />
        <div className="relative z-10 mx-auto max-w-4xl px-6 pb-14 pt-16 text-white">
          <h1 className="font-serif text-[60px] leading-none tracking-tight drop-shadow">How we know</h1>
          <p className="mt-4 max-w-2xl text-[16px] text-white/90 drop-shadow">
            A guide is only useful if you can tell which parts to trust. Every claim on Clearance carries its evidence, and this page shows what we
            tested, what we corrected, and what we still couldn&apos;t confirm.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-6 pb-24 sm:px-8">
        {/* THE LEDGER */}
        <Reveal>
          <section className="grain relative overflow-hidden rounded-[28px] bg-carriage p-7 text-paper shadow-[0_40px_80px_-40px_rgb(0_0_0/.55)] sm:p-9">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brass/20 blur-3xl" />
            <div className="relative grid gap-8 md:grid-cols-[1.35fr_1fr] md:gap-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-brass-2">The ledger · {library.length} library guides</p>
                <p className="mt-4 flex items-baseline gap-3">
                  <span className="font-serif text-[88px] leading-[0.85] text-brass-2 [text-shadow:0_0_28px_rgb(224_189_133/.55)]">
                    <CountUp to={totals.checked} />
                  </span>
                  <span className="max-w-[12rem] text-[15px] leading-snug text-paper/80">claims checked against the page they cite</span>
                </p>
                <div className="mt-7 flex h-3 overflow-hidden rounded-full bg-white/10">
                  <span className="animate-grow h-full origin-left bg-ev-tested" style={{ width: `${(totals.supported / totals.checked) * 100}%` }} />
                  <span className="animate-grow h-full origin-left bg-paper/35 [animation-delay:.4s]" style={{ width: `${(totals.downgraded / totals.checked) * 100}%` }} />
                </div>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-paper/75">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-ev-tested" />
                    <b className="font-semibold text-paper"><CountUp to={totals.supported} /></b> supported by their source
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-paper/35" />
                    <b className="font-semibold text-paper"><CountUp to={totals.downgraded} /></b> downgraded, then relabelled or rewritten
                  </span>
                </div>
              </div>
              <div className="grid content-center gap-5 border-white/10 md:border-l md:pl-10">
                <div>
                  <p className="font-serif text-[48px] leading-none text-paper"><CountUp to={totals.corrections} /></p>
                  <p className="mt-1 text-[13.5px] text-paper/70">research corrections, where the re-check overruled the first pass</p>
                </div>
                <div className="border-t border-white/10 pt-5">
                  <div className="flex items-center gap-3">
                    <p className="font-serif text-[48px] leading-none text-paper"><CountUp to={totals.tested} /></p>
                    {totals.tested === 0 && <span className="rounded-full border border-brass-2/50 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.16em] text-brass-2">Next up</span>}
                  </div>
                  <p className="mt-1 text-[13.5px] text-paper/70">steps tested hands-on with free developer accounts</p>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* EVIDENCE LADDER */}
        <section>
          <Reveal>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-brass">Every claim carries one</p>
            <h2 className="mt-1 font-serif text-[40px] leading-none">Evidence labels</h2>
            <p className="mt-3 max-w-2xl text-[15px] text-ink-2">
              From strongest to weakest. In a guide, click any label to see the sources and quotes behind the claim.
            </p>
          </Reveal>
          <div className="relative mt-8">
            <div className="absolute left-[10%] right-[10%] top-[15px] hidden h-[3px] rounded-full bg-gradient-to-r from-ev-tested via-ev-community to-ev-unverified opacity-60 lg:block" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {EVIDENCE_ORDER.map((k, i) => {
                const e = EVIDENCE[k];
                return (
                  <Reveal key={k} delay={i * 0.08}>
                    <div className="flex h-full flex-col items-start lg:items-center lg:text-center">
                      <span
                        className="relative z-10 hidden h-8 w-8 items-center justify-center rounded-full border-4 border-paper lg:flex"
                        style={{ background: e.color, boxShadow: `0 0 0 1px ${e.color}, 0 0 18px ${e.color}` }}
                      >
                        <span className="text-[11px] font-semibold text-white">{i + 1}</span>
                      </span>
                      <div className="card card-hover mt-0 flex w-full flex-1 flex-col p-5 lg:mt-4 lg:items-center">
                        <p className="font-serif text-[26px] leading-none">{e.short}</p>
                        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-2">{e.blurb}</p>
                        <div className="mt-4 w-full border-t border-line pt-3">
                          <div className="flex items-baseline justify-between text-[12px] text-ink-3 lg:justify-center lg:gap-1.5">
                            <span className="font-serif text-[22px] leading-none text-ink">{counts[k]}</span>
                            <span>in the library</span>
                          </div>
                          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-paper-2">
                            <span className="animate-grow block h-full origin-left rounded-full" style={{ width: `${(counts[k] / maxCount) * 100}%`, background: e.color }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
            <div className="mt-3 hidden justify-between px-2 text-[10.5px] uppercase tracking-[0.22em] text-ink-3 lg:flex">
              <span>← Strongest</span>
              <span>Weakest →</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-serif text-[40px] leading-none">What we tried ourselves</h2>
          <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-ink-2">
            On {library.find((g) => g.verification.tested.length)?.verification.tested[0]?.date ?? "—"} we set up a real OAuth app on {library.filter((g) => g.verification.tested.length).map((g) => g.appName.split(" (")[0]).join(", ")} with free accounts, pointed each at Composio&apos;s callback, and stopped before granting access, publishing or submitting for review. Screenshots are only resized, cropped or masked to hide account names. Click one to open it full size.
          </p>
          <div className="mt-6 space-y-8">
            {library.filter((g) => g.verification.tested.length).map((g) => (
              <Reveal key={g.slug}>
                <div className="flex items-baseline justify-between gap-3">
                  <Link href={`/guides/${g.slug}#receipts`} className="font-serif text-[26px] hover:underline">{g.appName}</Link>
                  <span className="text-[13px] text-ink-3">{g.verification.tested.length} steps tested</span>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {g.verification.tested.map((t, i) => (
                    <a key={i} href={t.screenshot ?? `/guides/${g.slug}#receipts`} target={t.screenshot ? "_blank" : undefined} rel="noreferrer" className="card card-hover flex flex-col overflow-hidden">
                      {t.screenshot && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.screenshot} alt={`Screenshot: ${t.step}`} loading="lazy" className="h-32 w-full border-b border-line object-cover object-top" />
                      )}
                      <div className="p-3.5">
                        <p className="text-[13.5px] font-medium leading-snug text-ink">{t.step}</p>
                        <p className="mt-1 text-[12.5px] leading-snug text-ink-2">{t.result}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-serif text-[40px] leading-none">Method</h2>
          <ol className="mt-5 space-y-3 text-[15px] leading-relaxed text-ink-2">
            <li><b className="text-ink">1. Broad research.</b> Four research agents surveyed 25+ providers (official docs first, then forums for real timelines) and wrote cited notes. These are in the repo under <code>docs/research</code>.</li>
            <li><b className="text-ink">2. Re-verification per guide.</b> For the six library guides, a second agent re-opened the key sources, fixed what the first pass got wrong, and recorded each correction.</li>
            <li><b className="text-ink">3. Hands-on attempts.</b> Where a free account allows it, we create the OAuth app ourselves and record what happens. Those steps are labelled <i>Tested</i>. {totals.tested === 0 ? "None are recorded yet; until then, nothing on the site is labelled Tested." : `${totals.tested} steps recorded so far.`}</li>
            <li><b className="text-ink">4. Live guides.</b> For apps outside the library, the agent researches, writes, then a separate pass checks each sourced claim against the text it actually retrieved. Claims citing pages it never read are automatically marked <i>Unverified</i>.</li>
          </ol>
        </section>

        <section>
          <h2 className="font-serif text-[40px] leading-none">Per guide</h2>
          <div className="mt-5 space-y-4">
            {library.map((g, i) => (
              <Reveal key={g.slug} delay={Math.min(i, 3) * 0.05}>
              <div className="card p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <Link href={`/guides/${g.slug}#receipts`} className="font-serif text-[28px] hover:underline">{g.appName}</Link>
                  <span className="text-[13px] text-ink-3">
                    {g.verification.claimsChecked} checked · {g.verification.claimsSupported} supported · {g.verification.claimsDowngraded} downgraded · {g.verification.tested.length} tested
                  </span>
                </div>
                {g.verification.corrections.length > 0 && (
                  <ul className="mt-3 space-y-2 text-[14px]">
                    {g.verification.corrections.map((c, i) => (
                      <li key={i} className="border-l-2 border-rust/50 pl-3">
                        <span className="text-ink-3 line-through">{c.before}</span>
                        <br />
                        {c.after} <span className="text-[12.5px] text-ink-3">({c.why})</span>
                      </li>
                    ))}
                  </ul>
                )}
                {g.openQuestions.length > 0 && (
                  <p className="mt-3 text-[13.5px] text-ink-2">
                    <b>Still uncertain:</b> {g.openQuestions.map((q) => q.question).join(" · ")}
                  </p>
                )}
              </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-serif text-[40px] leading-none">Limitations</h2>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
            <li>Review timelines are mostly community-reported; providers rarely publish service-level commitments. We show ranges, not promises.</li>
            <li>Hands-on tests cover {library.filter((g) => g.verification.tested.length).map((g) => g.appName.split(" (")[0]).join(", ")} up to the consent screen. {library.filter((g) => !g.verification.tested.length).map((g) => g.appName.split(" (")[0]).join(", ")} are sourced but not yet tested.</li>
            <li>We never completed a provider approval (e.g. Google CASA or Slack Marketplace), and we stopped before clicking Allow, publishing or submitting. Those stages are sourced, not tested.</li>
            <li>The live agent&apos;s verifier checks claims against pages it read; it can&apos;t catch a page that is itself out of date.</li>
            <li>Policies change often (Slack, Salesforce, HubSpot, Spotify all changed in 2025–26). Always check the &ldquo;last checked&rdquo; date.</li>
          </ul>
        </section>
      </div>
      <Footer />
    </main>
  );
}
