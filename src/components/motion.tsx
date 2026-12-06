"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { TrainFront } from "lucide-react";
import Image from "next/image";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Respect the OS "reduce motion" setting everywhere. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Fades, lifts and un-blurs its children the first time they scroll into view. */
export function Reveal({ children, delay = 0, y = 22, className = "" }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** A number that counts up when it first becomes visible. */
export function CountUp({ to, className = "" }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: reduce ? 0 : 1.4, ease: EASE, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return (
    <span ref={ref} className={className}>
      {n}
    </span>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789–·";

/** Split-flap text: each character cycles through glyphs before settling, like a station board. */
export function SplitFlap({ text, delay = 0, color }: { text: string; delay?: number; color?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(text);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!inView || reduce) return;
    const chars = [...text.toUpperCase()];
    const settleAt = chars.map((_, i) => 6 + i * 1.6 + Math.random() * 4);
    let frame = 0;
    let id: ReturnType<typeof setInterval>;
    const t = setTimeout(() => {
      setStarted(true);
      id = setInterval(() => {
        frame++;
        setShown(chars.map((ch, i) => (ch === " " || frame >= settleAt[i] ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""));
        if (frame > Math.max(...settleAt)) clearInterval(id);
      }, 45);
    }, delay);
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, [inView, text, delay, reduce]);
  return (
    <span ref={ref} className="inline-block whitespace-nowrap" style={{ color, opacity: started || reduce ? 1 : 0.15, transition: "opacity .2s" }}>
      {shown}
    </span>
  );
}

/** Live station clock. Renders nothing on the server to avoid a hydration mismatch. */
export function Clock() {
  const [t, setT] = useState<string>("");
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-2 tabular-nums">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8ee6a6]" />
      {t || "--:--"}
    </span>
  );
}

/**
 * The hero window. The carriage sways gently, the view shifts with the pointer (parallax),
 * sunlight sweeps across the glass, and the scene eases back and dims as you scroll away.
 */
export function TrainWindow({ desktop, mobile, children }: { desktop: string; mobile: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.2]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.55]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const contentO = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 20 });
  const sy = useSpring(py, { stiffness: 60, damping: 20 });

  return (
    <section
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set(((e.clientX - r.left) / r.width - 0.5) * -18);
        py.set(((e.clientY - r.top) / r.height - 0.5) * -10);
      }}
      className="relative isolate min-h-[100svh] overflow-hidden bg-carriage"
    >
      <motion.div className="absolute inset-0" style={{ scale, x: sx, y: sy }}>
        <div className="animate-sway absolute inset-0">
          <Image src={desktop} alt="" fill priority sizes="100vw" className="hidden object-cover object-center sm:block" />
          <Image src={mobile} alt="" fill priority sizes="100vw" className="object-cover object-center sm:hidden" />
        </div>
      </motion.div>
      {/* sunlight flickering through passing trees */}
      <div className="sunbeam pointer-events-none absolute inset-0 mix-blend-soft-light" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/30" />
      {/* soft shade behind the headline and copy, instead of a box */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_42%_38%_at_50%_44%,rgb(10_18_12/.42),transparent_72%)]" />
      <motion.div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
      <motion.div className="relative z-10" style={{ y: contentY, opacity: contentO }}>
        {children}
      </motion.div>
    </section>
  );
}

/** Slow parallax for a decorative image band. */
export function ParallaxBand({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "8%"]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div className="absolute inset-x-0 -bottom-[14%] -top-[14%]" style={{ y }}>
        <Image src={src} alt="" fill sizes="100vw" className="object-cover object-bottom" />
      </motion.div>
    </div>
  );
}

/**
 * The core insight, animated: two trains leave together. The first-connection train arrives within the hour;
 * the production train crawls through days, weeks and months, and for some apps never arrives.
 */
export function TwoTracks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const stops = ["today", "1 day", "1 wk", "1 mo", "3 mo", "never?"];
  return (
    <div ref={ref} className="card overflow-hidden p-6">
      {[
        { label: "First connection", note: "under an hour", to: 9, dur: 1.1, color: "bg-ev-tested" },
        { label: "Production", note: "0 days → never, depends on scope", to: 88, dur: 3.6, color: "bg-rust" },
      ].map((t, i) => (
        <div key={t.label} className={i ? "mt-6" : ""}>
          <div className="flex items-baseline justify-between text-[13px]">
            <span className="font-medium">{t.label}</span>
            <motion.span className="text-ink-3" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: t.dur + 0.3 }}>
              {t.note}
            </motion.span>
          </div>
          <div className="relative mt-2 h-8">
            <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_10px,transparent_10px_16px)] opacity-20" />
            <motion.div
              className={`absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full ${t.color}`}
              initial={{ width: 0 }}
              animate={inView ? { width: `${t.to}%` } : {}}
              transition={{ duration: t.dur, ease: i ? [0.6, 0, 0.9, 0.6] : EASE, delay: 0.3 }}
            />
            <motion.span
              className={`absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white ${t.color}`}
              initial={{ left: "0%" }}
              animate={inView ? { left: `${t.to}%` } : {}}
              transition={{ duration: t.dur, ease: i ? [0.6, 0, 0.9, 0.6] : EASE, delay: 0.3 }}
            >
              <TrainFront className="h-3.5 w-3.5" />
            </motion.span>
          </div>
        </div>
      ))}
      <div className="relative mt-2 h-4 text-[11px] text-ink-3">
        {stops.map((s, i) => (
          <span key={s} className="absolute -translate-x-1/2" style={{ left: `${(i / (stops.length - 1)) * 92 + 4}%` }}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Thin brass progress line at the top of long pages. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-brass-2 via-brass to-rust" style={{ scaleX }} />;
}

/** A small train that rides down the route line as the reader scrolls through the stages. */
export function RouteRail({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });
  const top = useTransform(p, (v) => `${v * 100}%`);
  return (
    // One geometry for everything: the track, the progress fill, the station markers and the train
    // are all centred on x = 12px (markers sit at -left-12 with w-6 inside the li, which starts at pl-12).
    <ol ref={ref} className="relative space-y-6 pl-12">
      <span aria-hidden className="absolute bottom-0 left-[11px] top-0 border-l-2 border-dashed border-ink/15" />
      <motion.span aria-hidden className="absolute left-[11px] top-0 w-[2px] origin-top rounded-full bg-carriage" style={{ height: top }} />
      <motion.span
        aria-hidden
        className="absolute left-[12px] z-10 flex h-[30px] w-[30px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-carriage text-paper shadow-lg ring-4 ring-paper"
        style={{ top }}
      >
        <TrainFront className="h-4 w-4" />
      </motion.span>
      {children}
    </ol>
  );
}

/** Lift-and-tilt on hover for cards that are links. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });
  return (
    <motion.div
      className={className}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      whileHover={{ y: -4 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx.set(((e.clientY - r.top) / r.height - 0.5) * -8);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * "How a guide is made": a rail runs above the four step cards. Each station sits exactly over its card's
 * number; as the train passes a station, that step's number lights up with a brass glow.
 */
export function HowSteps({ steps }: { steps: [string, string, string][] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });
  const [lit, setLit] = useState(-1);
  useMotionValueEvent(p, "change", (v) => setLit(Math.min(steps.length - 1, Math.floor(v * steps.length + 0.08) - (v < 0.02 ? 1 : 0))));
  // the rail runs from the first station (card padding, 20px + 6px dot centre) to the right edge of the last card
  const left = useTransform(p, (v) => `calc(26px + ${v} * (100% - 52px))`);
  return (
    <div ref={ref}>
      <div className="relative mb-6 hidden h-8 md:block" aria-hidden>
        <div className="absolute left-[26px] right-[26px] top-1/2 h-px -translate-y-1/2 bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_8px,transparent_8px_14px)] opacity-25" />
        <motion.div className="absolute left-[26px] right-[26px] top-1/2 h-[3px] origin-left -translate-y-1/2 rounded-full bg-gradient-to-r from-brass-2 via-brass to-carriage" style={{ scaleX: p }} />
        <div className="absolute inset-0 grid grid-cols-4 gap-4">
          {steps.map(([n], i) => (
            <span key={n} className="relative">
              <span
                className={`absolute left-[20px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-paper transition-all duration-500 ${i <= lit ? "scale-125 bg-brass shadow-[0_0_0_4px_rgb(224_189_133/.35),0_0_18px_4px_rgb(224_189_133/.7)]" : "bg-ink/70"}`}
              />
            </span>
          ))}
        </div>
        <motion.span
          className="absolute top-1/2 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-carriage text-paper shadow-lg ring-4 ring-paper"
          style={{ left }}
        >
          <TrainFront className="h-4 w-4" />
        </motion.span>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {steps.map(([n, t, d], i) => {
          const on = i <= lit;
          return (
            <Reveal key={n} delay={i * 0.12}>
              <div className={`card card-hover h-full p-5 transition-[box-shadow,border-color] duration-500 ${on ? "!border-brass/40 shadow-[0_0_0_1px_rgb(185_138_75/.15),0_24px_60px_-28px_rgb(185_138_75/.55)]" : ""}`}>
                <p
                  className={`font-serif text-[40px] leading-none tabular-nums transition-all duration-700 ${on ? "text-brass" : "text-ink/20"}`}
                  style={{ textShadow: on ? "0 0 18px rgb(224 189 133 / .85), 0 0 42px rgb(224 189 133 / .45)" : "none" }}
                >
                  {n}
                </p>
                <p className="mt-3 font-serif text-[26px] leading-none">{t}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{d}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
