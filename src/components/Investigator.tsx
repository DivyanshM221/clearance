"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, FileSearch, Globe, Loader2, PenLine, Search, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import type { StoredGuide } from "@/lib/schema";
import type { AgentEvent } from "@/lib/agent/investigate";
import { Nav } from "@/components/Nav";
import { GuideView } from "@/components/GuideView";
import { SearchCapsule, type LibraryIndex, findInLibrary } from "@/components/SearchCapsule";
import { host } from "@/lib/format";

type Ev = AgentEvent | { type: "cached"; slug: string };
type Line = { id: number; icon: "search" | "read" | "think" | "write" | "check" | "warn" | "phase"; text: string; sub?: string };

const PHASES = [
  ["research", "Research", "Docs, policies, forums"],
  ["extract", "Write", "Stages, timelines, who does what"],
  ["verify", "Verify", "Every claim vs. its source"],
  ["save", "Publish", "Shareable link"],
] as const;

export function Investigator({ initialApp, index }: { initialApp: string; index: LibraryIndex }) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  const [phase, setPhase] = useState<string>("");
  const [guide, setGuide] = useState<StoredGuide | null>(null);
  const [error, setError] = useState("");
  const [sources, setSources] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(false);
  const idRef = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  const push = (l: Omit<Line, "id">) => setLines((x) => [...x.slice(-80), { ...l, id: idRef.current++ }]);

  useEffect(() => {
    if (!initialApp || started.current) return;
    const hit = findInLibrary(initialApp, index);
    if (hit) {
      router.replace(`/guides/${hit.slug}`);
      return;
    }
    started.current = true;
    const t0 = Date.now();
    const timer = setInterval(() => setElapsed(Math.round((Date.now() - t0) / 1000)), 1000);
    (async () => {
      try {
        const res = await fetch("/api/investigate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ app: initialApp }) });
        if (!res.body) throw new Error("No response stream");
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const parts = buf.split("\n");
          buf = parts.pop() ?? "";
          for (const p of parts) if (p.trim()) handle(JSON.parse(p) as Ev);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Connection lost");
      } finally {
        clearInterval(timer);
      }
    })();

    function handle(e: Ev) {
      switch (e.type) {
        case "cached":
          router.replace(`/guides/${e.slug}`);
          break;
        case "phase":
          setPhase(e.phase);
          push({ icon: "phase", text: e.label });
          break;
        case "search":
          push({ icon: "search", text: `Searching “${e.query}”` });
          break;
        case "results":
          setSources((s) => [...new Set([...s, ...e.items.map((i) => i.url)])]);
          push({ icon: "read", text: `${e.items.length} results`, sub: e.items.slice(0, 3).map((i) => host(i.url)).join(" · ") });
          break;
        case "fetch":
          push({ icon: "read", text: `Reading ${host(e.url)}`, sub: e.url });
          break;
        case "fetched":
          if (e.ok) setSources((s) => (s.includes(e.url) ? s : [...s, e.url]));
          else push({ icon: "warn", text: "A page couldn't be read; moving on" });
          break;
        case "thought":
          push({ icon: "think", text: e.text.length > 220 ? e.text.slice(0, 220) + "…" : e.text });
          break;
        case "section":
          push({ icon: "write", text: e.name });
          break;
        case "verdict":
          push({ icon: e.verdict === "supported" ? "check" : "warn", text: `${e.verdict === "supported" ? "Supported" : "Downgraded"}: ${e.claim.slice(0, 110)}${e.claim.length > 110 ? "…" : ""}`, sub: e.note });
          break;
        case "verified":
          push({ icon: "check", text: `${e.checked} claims checked · ${e.supported} supported · ${e.downgraded} downgraded · ${e.unchecked} not checkable` });
          break;
        case "done":
          setGuide(e.guide);
          window.history.replaceState(null, "", `/guides/${e.guide.slug}`);
          break;
        case "error":
          setError(e.message);
          break;
      }
    }
  }, [initialApp, index, router]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  if (guide)
    return (
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="flex-1">
        <GuideView guide={guide} />
      </motion.main>
    );

  const phaseIdx = PHASES.findIndex((p) => p[0] === phase);

  return (
    <main className="relative isolate min-h-[100svh] flex-1 overflow-hidden bg-[#070b14] text-white">
      <Image src="/scenes/window-night.png" alt="" fill priority sizes="100vw" className="object-cover object-center opacity-90" />
      <div className="stars animate-twinkle pointer-events-none absolute inset-x-0 top-0 h-[55%] opacity-70" />
      <div className="stars animate-twinkle pointer-events-none absolute inset-x-0 top-[6%] h-[50%] rotate-180 opacity-50 [animation-delay:2s]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/60" />
      <Nav />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-5 pb-20 pt-[8svh]">
        {!initialApp ? (
          <div className="w-full pt-[8svh] text-center">
            <h1 className="font-serif text-[54px] leading-none tracking-tight sm:text-[68px]">Where to next?</h1>
            <p className="mx-auto mt-4 max-w-lg text-[15px] text-white/80">
              Name any app or paste its website. The agent researches its developer docs and policies, writes a guide, then fact-checks it, live.
            </p>
            <div className="mx-auto mt-8 max-w-xl">
              <SearchCapsule index={index} chips={["Notion", "Zoom", "Linear", "Calendly", "airtable.com", "Dropbox"]} />
            </div>
          </div>
        ) : (
          <>
            <p className="glass rounded-full px-3.5 py-1 text-[12px]">Live investigation · {elapsed}s</p>
            <h1 className="mt-4 text-center font-serif text-[46px] leading-none tracking-tight sm:text-[60px]">
              Clearing the route to <em className={`italic ${!error ? "shimmer-text" : ""}`}>{initialApp}</em>
            </h1>
            {/* PHASE RAIL */}
            <div className="relative mt-8 h-1 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brass-2 to-[#8ee6a6] shadow-[0_0_12px_#e0bd85]"
                animate={{ width: `${phaseIdx < 0 ? 4 : ((phaseIdx + 0.5) / PHASES.length) * 100}%` }}
                transition={{ type: "spring", stiffness: 60, damping: 18 }}
              />
              {!error && <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent,rgb(255_255_255/.35),transparent)] bg-[length:200%_100%]" />}
            </div>
            <div className="mt-3 grid w-full grid-cols-4 gap-2">
              {PHASES.map(([id, label, sub], i) => {
                const state = i < phaseIdx ? "done" : i === phaseIdx ? "now" : "next";
                return (
                  <div key={id} className={`glass-dark rounded-2xl p-3 transition ${state === "now" ? "ring-1 ring-brass-2/70" : ""} ${state === "next" ? "opacity-50" : ""}`}>
                    <div className="flex items-center gap-2 text-[13px] font-medium">
                      {state === "done" ? <Check className="h-4 w-4 text-[#8ee6a6]" /> : state === "now" && !error ? <Loader2 className="h-4 w-4 animate-spin text-brass-2" /> : <span className="h-4 w-4 rounded-full border border-white/30" />}
                      {label}
                    </div>
                    <p className="mt-1 hidden text-[11.5px] text-white/55 sm:block">{sub}</p>
                  </div>
                );
              })}
            </div>
            {/* CONDUCTOR'S LOG */}
            <div className="glass-dark mt-4 w-full overflow-hidden rounded-[24px]">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-[12px] uppercase tracking-[0.2em] text-white/60">
                <span>Conductor&apos;s log</span>
                {/* Search grounding reports its sources when a research pass ends, so avoid showing a discouraging "0". */}
                <span>{sources.length ? `${sources.length} sources found` : error ? "No sources" : "Searching the web…"}</span>
              </div>
              <div ref={logRef} className="h-[46svh] space-y-2 overflow-y-auto px-5 py-4 font-mono text-[12.5px]">
                <AnimatePresence initial={false}>
                  {lines.map((l) => (
                    <motion.div key={l.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${l.icon === "phase" ? "pt-2 text-brass-2" : l.icon === "think" ? "text-white/55 italic" : "text-white/85"}`}>
                      <LineIcon k={l.icon} />
                      <div className="min-w-0">
                        <p className="break-words">{l.text}</p>
                        {l.sub && <p className="truncate text-[11.5px] text-white/40">{l.sub}</p>}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {!lines.length && !error && <p className="text-white/50">Boarding…</p>}
              </div>
            </div>
            {error && (
              <div className="mt-4 w-full rounded-2xl bg-rust/90 p-4 text-[14px]">
                <p className="font-medium">The agent hit a signal problem: {error}</p>
                <button onClick={() => window.location.reload()} className="mt-2 rounded-full bg-white px-3 py-1 text-[13px] text-ink">Try again</button>
              </div>
            )}
            <p className="mt-4 text-center text-[12.5px] text-white/50">Typically 1–3 minutes. Every claim it writes is re-checked against the pages it cites.</p>
          </>
        )}
      </div>
    </main>
  );
}

function LineIcon({ k }: { k: Line["icon"] }) {
  const c = "mt-0.5 h-3.5 w-3.5 shrink-0";
  switch (k) {
    case "search": return <Search className={c} />;
    case "read": return <Globe className={c} />;
    case "think": return <Sparkles className={c} />;
    case "write": return <PenLine className={c} />;
    case "check": return <ShieldCheck className={`${c} text-[#8ee6a6]`} />;
    case "warn": return <TriangleAlert className={`${c} text-[#ffb15c]`} />;
    default: return <FileSearch className={c} />;
  }
}
