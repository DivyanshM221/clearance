import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden">
      <div className="relative h-[340px]">
        <Image src="/scenes/station-dawn.png" alt="" fill sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-paper via-paper/10 to-black/30" />
        <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-6 pb-8 text-white sm:px-8">
          <p className="font-serif text-[32px] leading-none drop-shadow">Clearance</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-white/85">
            <Link href="/guides">Departures</Link>
            <Link href="/investigate">Investigate an app</Link>
            <Link href="/how-we-know">How we know</Link>
            <span>Guides are research, not legal advice. Policies change; check the &ldquo;last checked&rdquo; date.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
