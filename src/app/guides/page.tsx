import type { Metadata } from "next";
import Image from "next/image";
import { Nav } from "@/components/Nav";
import { DepartureBoard } from "@/components/DepartureBoard";
import { SearchCapsule } from "@/components/SearchCapsule";
import { Footer } from "@/components/Footer";
import { library } from "@/data/guides";
import { libraryIndex } from "@/lib/library-index";
import { listGenerated } from "@/lib/store";

export const metadata: Metadata = { title: "Departures" };
export const instant = false;

export default async function Guides() {
  const generated = await listGenerated();
  return (
    <main className="flex-1">
      <section className="relative isolate overflow-hidden">
        <Image src="/scenes/sky-golden.png" alt="" fill priority sizes="100vw" className="animate-drift object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-paper" />
        <Nav />
        <div className="relative z-10 mx-auto max-w-3xl px-6 pb-16 pt-16 text-center text-white">
          <h1 className="font-serif text-[60px] leading-none tracking-tight drop-shadow">Departures</h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] text-white/90 drop-shadow">
            Hand-verified guides for six apps with very different routes to production. Not here? Ask the agent.
          </p>
          <div className="mx-auto mt-6 max-w-xl"><SearchCapsule index={libraryIndex} /></div>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-10 px-4 pb-24 sm:px-8">
        <DepartureBoard guides={library} title="Verified departures" />
        {generated.length > 0 && <DepartureBoard guides={generated} title="Investigated live" generated />}
      </div>
      <Footer />
    </main>
  );
}
