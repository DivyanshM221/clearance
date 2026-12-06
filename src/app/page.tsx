import Link from "next/link";
import { Nav } from "@/components/Nav";
import { SearchCapsule } from "@/components/SearchCapsule";
import { DepartureBoard } from "@/components/DepartureBoard";
import { library } from "@/data/guides";
import { libraryIndex } from "@/lib/library-index";
import { ArchetypeCards } from "@/components/ArchetypeCards";
import type { Archetype } from "@/lib/schema";
import { Footer } from "@/components/Footer";
import { HowSteps, ParallaxBand, Reveal, TrainWindow, TwoTracks } from "@/components/motion";

const ARCHETYPES: Archetype[] = ["instant", "capped", "review", "scope", "business", "ai-policy"];

export default function Home() {
  const examples = Object.fromEntries(
    ARCHETYPES.map((a) => [a, library.filter((g) => g.archetypes.includes(a)).map(({ slug, appName, website }) => ({ slug, appName, website }))]),
  ) as Record<Archetype, { slug: string; appName: string; website: string }[]>;
  return (
    <main className="flex-1">
      {/* HERO: looking out of the carriage window */}
      <TrainWindow desktop="/scenes/window-midday.png" mobile="/scenes/window-midday-mobile.png">
        <Nav />
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 pt-[14svh] text-center text-white sm:pt-[17svh]">
          <span className="glass animate-rise rounded-full px-3.5 py-1 text-[12px] tracking-wide">OAuth app approval, mapped before you leave</span>
          <h1 className="animate-rise mt-5 font-serif text-[52px] leading-[0.95] tracking-tight drop-shadow-[0_2px_24px_rgba(0,0,0,.25)] sm:text-[78px] [animation-delay:80ms]">
            Know the whole journey
            <br />
            <em className="italic">before</em> you leave.
          </h1>
          <p className="text-legible animate-rise mt-5 max-w-xl text-[16.5px] font-medium leading-relaxed text-white [animation-delay:160ms]">
            Creating an OAuth app takes ten minutes. Getting it approved can take a day or a quarter. Clearance shows you which, why, and
            what an agent can do for you along the way.
          </p>
          <div className="animate-rise mt-8 w-full max-w-xl [animation-delay:240ms]">
            <SearchCapsule index={libraryIndex} chips={["Gmail", "Slack", "HubSpot", "Spotify", "notion.so", "Zoom"]} />
          </div>
          {/* scroll hint: in the normal flow under the chips, so it can never overlap them */}
          <a
            href="#departures"
            className="text-legible animate-rise mt-8 hidden flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-white/85 transition hover:text-white sm:flex [animation-delay:400ms] [@media(max-height:720px)]:hidden"
          >
            See departures
            <span className="animate-cue block h-6 w-px bg-white/70" />
          </a>
        </div>
      </TrainWindow>

      {/* DEPARTURES */}
      <section id="departures" className="relative -mt-24 scroll-mt-6 px-4 pb-24 sm:px-8">
        <div className="relative z-10 mx-auto max-w-6xl">
          <Reveal y={40}>
            <DepartureBoard guides={library} />
          </Reveal>
          <div className="mt-4 flex justify-end">
            <Link href="/guides" className="text-[13.5px] text-ink-2 underline-offset-4 hover:underline">
              All departures & live investigations →
            </Link>
          </div>
        </div>
      </section>

      {/* TWO TIMELINES */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-24 sm:px-8 md:grid-cols-[1fr_1.1fr] md:items-center">
        <Reveal>
          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-brass">What we learned</p>
          <h2 className="mt-3 font-serif text-[44px] leading-[1] tracking-tight">Every app has two timelines.</h2>
          <p className="mt-5 text-[15.5px] leading-relaxed text-ink-2">
            <b className="text-ink">Time to first connection</b> is almost always under an hour: dev mode, test users, your own workspace.{" "}
            <b className="text-ink">Time to production</b>, when <i>any</i> user can connect without warnings or caps, ranges from zero (GitHub) to never
            (Spotify, unless you have 250k monthly users). And it depends on <i>what your agent does</i>: Google sign-in is instant; reading Gmail means a
            security assessment.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <TwoTracks />
        </Reveal>
      </section>

      {/* SIX ROUTES */}
      <section className="mx-auto max-w-6xl px-6 pb-24 sm:px-8">
        <Reveal>
          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-brass">Six kinds of route</p>
          <h2 className="mt-3 max-w-2xl font-serif text-[44px] leading-[1] tracking-tight">Most apps are a mix of these.</h2>
        </Reveal>
        <ArchetypeCards examples={examples} />
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="relative overflow-hidden">
        <ParallaxBand src="/scenes/hills.png" className="h-[220px] sm:h-[320px]" />
        <div className="bg-[#5f9b3a]/0">
          <div className="mx-auto max-w-6xl px-6 pb-24 pt-4 sm:px-8">
            <Reveal>
              <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-brass">How a guide is made</p>
              <h2 className="mt-3 max-w-2xl font-serif text-[44px] leading-[1] tracking-tight">An agent researches. Another checks its work. You see the receipts.</h2>
            </Reveal>
            <div className="mt-10">
              <HowSteps
                steps={[
                ["01", "Research", "Searches the provider's developer docs, policy pages and changelogs, then forums for real-world timelines."],
                ["02", "Write", "Turns findings into a route: stages, steps tagged agent vs you, timelines split into hands-on and waiting."],
                ["03", "Verify", "Re-reads every cited page and downgrades any claim its source doesn't support. Nothing is silently trusted."],
                ["04", "Share", "A permanent link and a Markdown export your team can follow without you explaining it."],
                ]}
              />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
