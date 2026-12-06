"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { Bot, Building2, Gauge, ShieldCheck, Split, Zap, type LucideIcon } from "lucide-react";
import type { Archetype } from "@/lib/schema";
import { ARCHETYPE, favicon } from "@/lib/format";

export const ARCHETYPE_ICON: Record<Archetype, LucideIcon> = {
  instant: Zap,
  capped: Gauge,
  review: ShieldCheck,
  scope: Split,
  business: Building2,
  "ai-policy": Bot,
};

const ACCENT: Record<Archetype, string> = {
  instant: "var(--color-ev-tested)",
  capped: "var(--color-ev-community)",
  review: "var(--color-ev-official)",
  scope: "var(--color-ev-inferred)",
  business: "var(--color-rust)",
  "ai-policy": "var(--color-brass)",
};

/** One-line caption under each mini route. */
const CAPTION: Record<Archetype, string> = {
  instant: "Straight through. No stops.",
  capped: "Runs, but only for a few riders.",
  review: "Held at the signal for inspection.",
  scope: "Easy branch, or the long one.",
  business: "Locked gate. Paperwork required.",
  "ai-policy": "Speed limit for agents.",
};

const Y = 30;
const X0 = 18;
const X1 = 222;
const OBST = 128;

/** A tiny track diagram per archetype. The train runs when the card scrolls into view. */
function MiniRoute({ a, run }: { a: Archetype; run: boolean }) {
  const c = ACCENT[a];
  const blocked = a === "capped" || a === "review" || a === "business";
  const t = { duration: 1.6, ease: [0.3, 0.7, 0.3, 1] as const, delay: 0.2 };
  return (
    <svg viewBox="0 0 240 60" className="h-full w-full" aria-hidden>
      {/* track */}
      {a === "scope" ? (
        <>
          <path d={`M${X0} ${Y} H90 C110 ${Y} 110 16 130 16 H${X1}`} fill="none" stroke="var(--color-ink)" strokeOpacity=".55" strokeWidth="2" />
          <path d={`M90 ${Y} C110 ${Y} 110 46 130 46 H${X1}`} fill="none" stroke="var(--color-ink)" strokeOpacity=".3" strokeWidth="2" strokeDasharray="5 5" />
        </>
      ) : (
        <>
          <line x1={X0} y1={Y} x2={blocked ? OBST : X1} y2={Y} stroke="var(--color-ink)" strokeOpacity=".55" strokeWidth="2" />
          {blocked && <line x1={OBST} y1={Y} x2={X1} y2={Y} stroke="var(--color-ink)" strokeOpacity=".25" strokeWidth="2" strokeDasharray="5 5" />}
        </>
      )}
      {/* stations */}
      <circle cx={X0} cy={Y} r="4" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="2" />
      {a === "scope" ? (
        <>
          <circle cx={X1} cy={16} r="4" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="2" />
          <circle cx={X1} cy={46} r="4" fill="var(--color-paper)" stroke="var(--color-ink)" strokeOpacity=".4" strokeWidth="2" />
          <text x={X1 - 8} y={10} textAnchor="end" className="fill-ink-3 font-mono text-[7px]">basic scopes</text>
          <text x={X1 - 8} y={58} textAnchor="end" className="fill-ink-3 font-mono text-[7px]">sensitive: audit</text>
        </>
      ) : (
        <circle cx={X1} cy={Y} r="4" fill="var(--color-paper)" stroke="var(--color-ink)" strokeOpacity={blocked ? 0.4 : 1} strokeWidth="2" />
      )}

      {/* obstacles */}
      {a === "capped" && (
        <g>
          <line x1={OBST + 6} y1={Y + 12} x2={OBST + 6} y2={Y - 14} stroke="var(--color-ink)" strokeWidth="2" />
          <motion.rect
            x={OBST + 6}
            y={Y - 16}
            width="34"
            height="5"
            rx="2"
            fill={c}
            style={{ originX: 0, originY: 0.5 }}
            initial={{ rotate: 0 }}
            animate={run ? { rotate: -35 } : {}}
            transition={{ delay: 1.8, duration: 0.5 }}
          />
          <text x={OBST + 12} y={Y + 22} className="fill-ink-3 font-mono text-[7px]">5–100 users</text>
        </g>
      )}
      {a === "review" && (
        <g>
          <line x1={OBST + 6} y1={Y + 12} x2={OBST + 6} y2={Y - 16} stroke="var(--color-ink)" strokeWidth="2" />
          <rect x={OBST} y={Y - 26} width="12" height="14" rx="3" fill="var(--color-ink)" />
          <motion.circle cx={OBST + 6} cy={Y - 19} r="3.4" fill="#ffb15c" animate={run ? { opacity: [1, 0.3, 1] } : {}} transition={{ repeat: Infinity, duration: 1.4, delay: 1.8 }} />
          <text x={OBST + 14} y={Y + 22} className="fill-ink-3 font-mono text-[7px]">days → weeks</text>
        </g>
      )}
      {a === "business" && (
        <g transform={`translate(${OBST - 2} ${Y - 26})`}>
          <path d="M4 10 V7 a6 6 0 0 1 12 0 V10" fill="none" stroke="var(--color-ink)" strokeWidth="2" />
          <rect x="1" y="10" width="18" height="13" rx="3" fill={c} />
          <text x="22" y="48" className="fill-ink-3 font-mono text-[7px]">entity · revenue · MAU</text>
        </g>
      )}
      {a === "ai-policy" && (
        <g>
          <circle cx={OBST} cy={Y - 17} r="10" fill="white" stroke={c} strokeWidth="3" />
          <text x={OBST} y={Y - 14.5} textAnchor="middle" className="fill-ink font-mono text-[7px] font-semibold">1/m</text>
          <text x={OBST + 14} y={Y + 22} className="fill-ink-3 font-mono text-[7px]">agent rate limits</text>
        </g>
      )}

      {/* trains */}
      {a === "scope" ? (
        <>
          <motion.circle r="6" fill={c} initial={{ cx: X0, cy: Y }} animate={run ? { cx: [X0, 90, 130, X1], cy: [Y, Y, 16, 16] } : {}} transition={{ ...t, times: [0, 0.35, 0.5, 1] }} />
          <motion.circle r="6" fill={c} fillOpacity=".45" initial={{ cx: X0, cy: Y }} animate={run ? { cx: [X0, 90, 130, 160], cy: [Y, Y, 46, 46] } : {}} transition={{ ...t, duration: 3, times: [0, 0.3, 0.5, 1] }} />
        </>
      ) : (
        <motion.circle
          r="6"
          cy={Y}
          fill={c}
          initial={{ cx: X0 }}
          animate={run ? { cx: a === "instant" ? X1 : a === "ai-policy" ? [X0, OBST - 14, X1 - 20] : OBST - 10 } : {}}
          transition={a === "ai-policy" ? { ...t, duration: 4.5, times: [0, 0.25, 1], ease: "linear" } : t}
        />
      )}
    </svg>
  );
}

export function ArchetypeCards({ examples }: { examples: Record<Archetype, { slug: string; appName: string; website: string }[]> }) {
  const order: Archetype[] = ["instant", "capped", "review", "scope", "business", "ai-policy"];
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {order.map((a, i) => (
        <Card key={a} a={a} i={i} apps={examples[a] ?? []} />
      ))}
    </div>
  );
}

function Card({ a, i, apps }: { a: Archetype; i: number; apps: { slug: string; appName: string; website: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const Icon = ARCHETYPE_ICON[a];
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      animate={run ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
      className="card card-hover flex h-full flex-col overflow-hidden"
    >
      <div className="relative h-[92px] border-b border-line bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] bg-paper-2/60 px-3 pt-2 [background-size:12px_12px]">
        <MiniRoute a={a} run={run} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl text-white" style={{ background: ACCENT[a] }}>
            <Icon className="h-4 w-4" />
          </span>
          <p className="text-[16px] font-medium">{ARCHETYPE[a].label}</p>
        </div>
        <p className="mt-2 font-serif text-[19px] italic leading-snug text-ink">{CAPTION[a]}</p>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{ARCHETYPE[a].blurb}</p>
        {apps.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
            <span className="mr-1 text-[11px] uppercase tracking-[0.16em] text-ink-3">Seen on</span>
            {apps.map((g) => (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[12px] text-ink-2 transition hover:border-ink/30 hover:text-ink"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={favicon(g.website)} alt="" className="h-3.5 w-3.5 rounded-sm" />
                {g.appName.split(" (")[0]}
              </Link>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
