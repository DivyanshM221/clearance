import Link from "next/link";

export function Nav({ tone = "light" }: { tone?: "light" | "dark" }) {
  const text = tone === "light" ? "text-white" : "text-ink";
  return (
    <header className={`relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between px-5 pt-5 sm:px-8 ${text}`}>
      <Link href="/" className="flex items-center gap-2.5">
        <Logo />
        <span className="font-serif text-[26px] leading-none tracking-tight">Clearance</span>
      </Link>
      <nav className={`${tone === "light" ? "glass" : "card !rounded-full"} hidden items-center gap-1 rounded-full px-2 py-1.5 text-[13.5px] md:flex`}>
        {[
          ["/guides", "Departures"],
          ["/#how", "How it works"],
          ["/how-we-know", "How we know"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="rounded-full px-4 py-1.5 opacity-90 transition hover:bg-white/20 hover:opacity-100">
            {label}
          </Link>
        ))}
      </nav>
      <Link
        href="/investigate"
        className={`rounded-full px-4 py-2 text-[13.5px] font-medium shadow-sm transition hover:-translate-y-px ${tone === "light" ? "bg-white text-ink" : "bg-ink text-paper"}`}
      >
        Investigate an app
      </Link>
    </header>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  // A signal light: the "clear to proceed" aspect.
  return (
    <svg viewBox="0 0 32 32" className={`h-7 w-7 ${className}`} aria-hidden>
      <rect x="9" y="2" width="14" height="24" rx="7" fill="currentColor" opacity=".16" />
      <rect x="9" y="2" width="14" height="24" rx="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="9" r="3.2" fill="currentColor" opacity=".35" />
      <circle cx="16" cy="19" r="3.2" fill="#7fd99a" />
      <path d="M16 26v4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
