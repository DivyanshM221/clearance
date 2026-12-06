"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, X } from "lucide-react";
import type { Evidence, Source } from "@/lib/schema";
import { EVIDENCE, host } from "@/lib/format";

type Open = { text: string; evidence: Evidence; sources: Source[]; note?: string } | null;
const Ctx = createContext<(o: Open) => void>(() => {});

export function EvidenceProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open>(null);
  return (
    <Ctx.Provider value={setOpen}>
      {children}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(null)}
            />
            <motion.aside
              role="dialog"
              aria-label="Evidence"
              className="fixed inset-y-3 right-3 z-50 flex w-[min(440px,calc(100vw-24px))] flex-col overflow-hidden rounded-[24px] bg-carriage text-paper shadow-2xl"
              initial={{ x: 480, opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 480, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <span className="font-serif text-[24px]">Evidence</span>
                <button onClick={() => setOpen(null)} className="rounded-full p-1.5 hover:bg-white/10" aria-label="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                <p className="text-[15px] leading-relaxed">{open.text}</p>
                <div className="rounded-2xl border border-white/10 p-4">
                  <span className="inline-flex items-center gap-2 text-[13px] font-medium">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: EVIDENCE[open.evidence].color }} />
                    {EVIDENCE[open.evidence].label}
                  </span>
                  <p className="mt-1.5 text-[13px] text-paper/70">{EVIDENCE[open.evidence].blurb}</p>
                  {open.note && <p className="mt-3 border-t border-white/10 pt-3 text-[13px] text-brass-2">{open.note}</p>}
                </div>
                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-paper/50">Sources ({open.sources.length})</p>
                  {open.sources.length === 0 && <p className="text-[13px] text-paper/60">No direct source. This is reasoning from the other evidence on this page.</p>}
                  <div className="space-y-2.5">
                    {open.sources.map((s, i) => (
                      <a
                        key={i}
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-2xl bg-white/[0.06] p-3.5 transition hover:bg-white/[0.1]"
                      >
                        <span className="flex items-start justify-between gap-3 text-[13.5px] font-medium">
                          {s.title}
                          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-60" />
                        </span>
                        <span className="mt-0.5 block text-[12px] text-paper/50">{host(s.url)}</span>
                        {s.quote && <span className="mt-2 block border-l-2 border-brass pl-3 text-[12.5px] italic text-paper/80">&ldquo;{s.quote}&rdquo;</span>}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

export function EvidenceBadge({ text, evidence, sources = [], note }: { text: string; evidence?: Evidence; sources?: Source[]; note?: string }) {
  const open = useContext(Ctx);
  if (!evidence) return null;
  const e = EVIDENCE[evidence];
  return (
    <button
      onClick={() => open({ text, evidence, sources, note })}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-white/70 px-2 py-0.5 align-middle text-[11px] font-medium text-ink-2 transition hover:border-ink/30 hover:text-ink"
      title={`${e.label}: click to see sources`}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: e.color }} />
      {e.short}
      {sources.length > 0 && <span className="text-ink-3">· {sources.length}</span>}
    </button>
  );
}
