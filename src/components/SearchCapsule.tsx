"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

export type LibraryIndex = { slug: string; names: string[] }[];

const norm = (s: string) => s.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[^a-z0-9]+/g, " ").trim();

export function findInLibrary(q: string, index: LibraryIndex) {
  const n = norm(q);
  if (!n) return undefined;
  return index.find((e) => e.names.some((name) => { const m = norm(name); return m === n || m.split(" ").includes(n) || n.startsWith(m + " ") || n === m.split(" ")[0]; }));
}

export function SearchCapsule({ index, chips, tone = "glass" }: { index: LibraryIndex; chips?: string[]; tone?: "glass" | "solid" }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const go = (value: string) => {
    const v = value.trim();
    if (!v) return;
    const hit = findInLibrary(v, index);
    router.push(hit ? `/guides/${hit.slug}` : `/investigate?app=${encodeURIComponent(v)}`);
  };
  const hit = findInLibrary(q, index);
  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className={`${tone === "glass" ? "border border-white/70 bg-paper/95 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/.55),0_0_0_6px_rgb(255_255_255/.14)] backdrop-blur-md" : "card text-ink"} flex items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5 transition focus-within:shadow-[0_24px_60px_-20px_rgb(0_0_0/.55),0_0_0_6px_rgb(224_189_133/.45)]`}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Where are you headed? Gmail, Slack, notion.so…"
          aria-label="App name or website"
          className={`min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-ink-3`}
        />
        <button type="submit" className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-medium shadow transition hover:-translate-y-px ${tone === "glass" ? "bg-carriage text-paper hover:bg-ink" : "bg-white text-ink"}`}>
          {q && !hit ? <><Sparkles className="h-4 w-4" /> Investigate live</> : <>Get clearance <ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>
      <p className={`mt-2 h-5 pl-5 text-[12.5px] ${tone === "glass" ? "text-legible text-white" : "text-ink-3"}`}>
        {q ? (hit ? "Verified guide available" : "Not in the library yet: our agent will research it live (about 1–3 min).") : ""}
      </p>
      {chips && (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {chips.map((c) => (
            <button
              key={c}
              onClick={() => go(c)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] transition hover:-translate-y-px ${tone === "glass" ? "glass text-white" : "card !rounded-full text-ink-2"}`}
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
