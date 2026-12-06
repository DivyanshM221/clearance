import Link from "next/link";
import type { StoredGuide } from "@/lib/schema";
import { boardTime, defaultUseCase, maxDifficulty } from "@/lib/format";
import { Clock, SplitFlap } from "@/components/motion";

function status(g: StoredGuide): { text: string; color: string } {
  const d = maxDifficulty(g);
  if (g.archetypes.includes("business") && d >= 5) return { text: "GATED", color: "#ff8a6b" };
  if (d >= 4) return { text: "DELAYS", color: "#ffb15c" };
  if (g.archetypes.includes("capped")) return { text: "CAPPED", color: "#ffd36b" };
  if (g.archetypes.includes("review")) return { text: "REVIEW", color: "#ffd36b" };
  return { text: "ON TIME", color: "#8ee6a6" };
}

function Cells({ text, delay, className = "", color }: { text: string; delay: number; className?: string; color?: string }) {
  return (
    <span className={`flap inline-flex items-center overflow-hidden rounded-[5px] px-2.5 py-1.5 ${className}`}>
      <SplitFlap text={text} delay={delay} color={color} />
    </span>
  );
}

export function DepartureBoard({ guides, title = "Departures", generated = false }: { guides: StoredGuide[]; title?: string; generated?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[#5b4526] bg-[#0b0c0b] p-2 shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)]">
      <div className="rounded-[20px] border border-[#2a2520] bg-[radial-gradient(120%_80%_at_50%_0%,#1d1b18_0%,#0b0c0b_70%)] p-4 sm:p-6">
        <div className="mb-4 flex items-end justify-between font-mono text-[11px] tracking-[0.22em] text-[#e0bd85]">
          <span className="text-[13px]">{title.toUpperCase()}</span>
          <Clock />
        </div>
        <div className="grid gap-2 font-mono text-[12.5px] uppercase tracking-[0.12em] sm:text-[13.5px]">
          <div className="hidden grid-cols-[1.6fr_1fr_1fr_0.9fr] gap-2 px-1 text-[10.5px] tracking-[0.24em] text-[#8f8a80] md:grid">
            <span>Destination</span>
            <span>First connection</span>
            <span>To production</span>
            <span>Status</span>
          </div>
          {guides.map((g, i) => {
            const u = defaultUseCase(g);
            const s = status(g);
            return (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}`}
                className="group grid grid-cols-2 gap-2 rounded-lg p-1 transition hover:translate-x-1 hover:bg-white/[0.05] md:grid-cols-[1.6fr_1fr_1fr_0.9fr]"
              >
                <Cells text={g.appName.split(" (")[0]} delay={i * 90} className="col-span-2 md:col-span-1" />
                <Cells text={boardTime(u.firstConnection)} delay={i * 90 + 120} />
                <Cells text={boardTime(u.production)} delay={i * 90 + 220} />
                <span className="col-span-2 flex items-center justify-between gap-2 md:col-span-1">
                  <span className="relative flex flex-1">
                    <Cells text={s.text} delay={i * 90 + 320} color={s.color} className="flex-1" />
                    <span className="absolute right-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 animate-twinkle rounded-full" style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }} />
                  </span>
                  <span className="hidden text-[#e0bd85] opacity-0 transition group-hover:opacity-100 md:inline">→</span>
                </span>
              </Link>
            );
          })}
        </div>
        <p className="mt-4 font-mono text-[10.5px] tracking-[0.18em] text-[#8f8a80]">
          {generated ? "INVESTIGATED BY THE CLEARANCE AGENT · CLAIMS AUTO-CHECKED" : "TIMES SHOWN FOR EACH APP'S MOST COMMON AI-AGENT USE CASE · WAIT TIME EXCLUDES HANDS-ON WORK"}
        </p>
      </div>
    </div>
  );
}
