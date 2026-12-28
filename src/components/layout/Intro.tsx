"use client";

import {
  AnimatePresence,
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NameTag, PointerArrow } from "@/components/layout/Cursor";
import { markHeroBuilt, markIntroDone, useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";
import { site } from "@/lib/site";

/** Everything after the sketch runs on one clock, in ms from when the cursor sets off. */
const SKETCH_MS = 170; // the sketch has this head start on the cursor
const WAIT_MS = 900; // the cursor sets off by now, whether or not the font and portrait are in
const FIRST = 290; // the cursor reaches the first part
const STEP = 260; // from one part to the next
const TRAVEL = 230; // how long the cursor takes to cross
const REVEAL = 420; // how long a part takes to turn real

const reveal = cubicBezier(...ease);
const travel = cubicBezier(0.65, 0, 0.35, 1);
const hold = () => 0;

type Box = { x: number; y: number; w: number; h: number };
type Kind = "nav" | "status" | "heading" | "flip" | "text" | "facts" | "button" | "image";
/** One part of the sketch, and when its lines give way to the real thing. */
type Part = { kind: Kind; box: Box; out: number };
/** One place the cursor stops: what it selects, what it uncovers and where it points. */
type Stop = { id: string; at: number; frame: Box; holes: Box[]; point: { x: number; y: number } };
/** `final` once the cursor has set off: the frames and cursor are then drawn for this reading. */
type Plan = { w: number; h: number; parts: Part[]; stops: Stop[]; end: number; final?: boolean };

const groups: { id: string; kinds: (Kind | "hello")[]; pad: number }[] = [
  { id: "nav", kinds: ["nav"], pad: 4 },
  { id: "heading", kinds: ["hello", "status", "heading"], pad: 8 },
  { id: "text", kinds: ["flip", "text", "facts"], pad: 8 },
  { id: "image", kinds: ["image"], pad: 8 },
  { id: "button", kinds: ["button"], pad: 8 },
];

const grow = (b: Box, x: number, y = x): Box => ({ x: b.x - x, y: b.y - y, w: b.w + x * 2, h: b.h + y * 2 });
const at = (b: Box, fx: number, fy: number) => ({ x: b.x + b.w * fx, y: b.y + b.h * fy });
const around = (all: Box[]): Box => {
  const x = Math.min(...all.map((b) => b.x));
  const y = Math.min(...all.map((b) => b.y));
  return { x, y, w: Math.max(...all.map((b) => b.x + b.w)) - x, h: Math.max(...all.map((b) => b.y + b.h)) - y };
};

/** Read the real hero under the cover: where each part is, and the route past them. */
function measure(): Plan {
  const w = window.innerWidth;
  const h = window.innerHeight;
  // Only what is on the first screen; a part that runs off the bottom is cut there
  const rect = (el: Element | null | undefined, seen = 0): Box | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const height = Math.min(r.bottom, h) - r.top;
    if (r.width < 8 || r.height < 8 || r.top < 0 || r.top > h - 48 || height < r.height * seen) return null;
    return { x: r.left, y: r.top, w: r.width, h: height };
  };
  const find = (kind: string) => document.querySelector(`[data-wire="${kind}"]`);

  const parts: Part[] = [];
  const stops: Stop[] = [];
  for (const g of groups) {
    const time = FIRST + stops.length * STEP;
    const found = g.kinds.flatMap((kind) => {
      // The portrait is worth a stop only when most of him is in view
      const box = rect(find(kind), kind === "image" ? 0.6 : 0);
      return box ? [{ kind, box }] : [];
    });
    if (!found.length) continue;
    for (const { kind, box } of found) if (kind !== "hello") parts.push({ kind, box, out: time });

    const all = around(found.map((f) => f.box));
    const stop: Stop = { id: g.id, at: time, frame: grow(all, g.pad), holes: [grow(all, g.pad)], point: at(all, 0.6, 0.5) };
    if (g.id === "nav") stop.point = at(all, 0.62, 0.6);
    if (g.id === "heading") stop.point = at(found[found.length - 1].box, w < 640 ? 0.7 : 0.8, 0.45);
    if (g.id === "image") {
      stop.point = at(all, 0.32, 0.45);
      stop.holes = [grow(all, 28, 8)]; // the two small cards hang over its sides
    }
    if (g.id === "button") {
      // Select the main button, and rest where the hero's own cursor will take over
      const main = rect(find("button")?.querySelector("a, button"));
      if (main) {
        stop.frame = grow(main, g.pad);
        stop.point = at(main, 0.82, 0.75);
      }
    }
    stops.push(stop);
  }

  // The theme switch's pull cord hangs out of the nav, down to where the heading starts
  const cord = rect(find("cord"));
  const nav = stops.find((s) => s.id === "nav");
  const heading = stops.find((s) => s.id === "heading");
  if (cord && nav) {
    const top = nav.holes[0].y + nav.holes[0].h;
    const bottom = Math.min(cord.y + cord.h + 8, heading ? heading.holes[0].y : h);
    if (bottom > top) nav.holes.push({ x: cord.x - 10, y: top, w: cord.w + 20, h: bottom - top });
  }

  return { w, h, parts, stops, end: stops.length ? stops[stops.length - 1].at + REVEAL : 0 };
}

/** The cover with every uncovered area cut out. The areas never overlap, so even-odd is enough. */
function cover({ w, h, stops }: Plan, t: number) {
  let d = `M0 0H${w}V${h}H0Z`;
  for (const s of stops) {
    const p = reveal(Math.min(1, Math.max(0, (t - s.at) / REVEAL)));
    if (p <= 0) continue;
    for (const b of s.holes) d += `M${b.x} ${b.y}h${(b.w * p).toFixed(1)}v${b.h}h${(-b.w * p).toFixed(1)}Z`;
  }
  return `path(evenodd, "${d}")`;
}

/**
 * Opening intro: the page gets built in front of you. The hero is sketched as a
 * wireframe in the exact places its parts sit. Then a cursor with my name goes
 * from box to box, and each one it selects turns into the real design. The real
 * hero stands underneath the whole time, and the cover over it is cut away part
 * by part. On wide screens the cursor comes to rest by the call to action, where
 * the hero's own cursor takes over. It plays on the home page only, once per
 * session, so a link to a case study or the resume opens straight away.
 */
export function Intro() {
  const introDone = useIntroDone();
  const [plan, setPlan] = useState<Plan | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const finish = useRef<() => void>(() => {});
  const clock = useMotionValue(0);

  // Stand the hero up under the cover, let that paint, then measure it
  useLayoutEffect(() => {
    if (introDone) return;
    markHeroBuilt();
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setPlan(measure()));
    });
    return () => cancelAnimationFrame(frame);
  }, [introDone]);

  useEffect(() => {
    if (introDone) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const start = performance.now();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let run: ReturnType<typeof animate> | undefined;
    let begun = false;
    let over = false;

    const stop = () => {
      over = true;
      run?.stop();
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
    };
    const done = () => {
      if (over) return;
      stop();
      markIntroDone();
    };
    const onKey = (e: KeyboardEvent) => {
      if (!e.metaKey && !e.ctrlKey) done();
    };
    finish.current = done;
    window.addEventListener("keydown", onKey);

    const begin = () => {
      if (begun || over) return;
      begun = true;
      const now = measure(); // again, in case the font has just come in
      if (!now.stops.length) return done();
      setPlan({ ...now, final: true });
      run = animate(clock, now.end, { duration: now.end / 1000, ease: "linear", onComplete: done });
    };

    const portrait = document.querySelector<HTMLImageElement>('[data-wire="image"] img');
    Promise.all([document.fonts?.ready, portrait?.decode().catch(() => {})]).then(() => {
      if (!over) timers.push(setTimeout(begin, Math.max(0, SKETCH_MS - (performance.now() - start))));
    });
    timers.push(setTimeout(begin, WAIT_MS));

    return stop;
  }, [introDone, clock]);

  useMotionValueEvent(clock, "change", (t) => {
    if (sheet.current && plan) sheet.current.style.clipPath = cover(plan, t);
  });

  const skip = () => finish.current();

  return (
    <AnimatePresence>
      {!introDone && (
        <motion.div
          key="intro"
          className="intro fixed inset-0 z-[200] overflow-hidden text-fg"
          initial={false}
          exit={{ opacity: 0, transition: { duration: 0.3, ease } }}
          onPointerDown={skip}
        >
          <div ref={sheet} aria-hidden className="absolute inset-0 bg-black" />
          {plan ? <Build plan={plan} clock={clock} /> : <Artboard />}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              skip();
            }}
            className="caption-1 absolute right-6 bottom-6 inline-flex min-h-11 items-center rounded-full px-4 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
          >
            Skip intro
          </button>
          <span className="sr-only" role="status">
            Loading the portfolio
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A faint layout grid over the page, like a fresh artboard. */
function Artboard({ opacity = 0.07 }: { opacity?: number | MotionValue<number> }) {
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 [background-image:linear-gradient(to_right,var(--ink)_1px,transparent_1px),linear-gradient(to_bottom,var(--ink)_1px,transparent_1px)] [background-size:48px_48px]"
      style={{ opacity }}
    />
  );
}

/** The sketch, the selection frames and the cursor. */
function Build({ plan, clock }: { plan: Plan; clock: MotionValue<number> }) {
  const grid = useTransform(clock, [plan.end - 400, plan.end], [0.07, 0]);
  return (
    <>
      <Artboard opacity={grid} />
      <svg aria-hidden className="absolute inset-0 size-full" viewBox={`0 0 ${plan.w} ${plan.h}`} fill="none">
        {plan.parts.map((p, i) => (
          <Shape key={p.kind} part={p} clock={clock} delay={i * STAGGER} />
        ))}
      </svg>
      {plan.stops.map((s) => (
        <Frame key={`${s.id}-${plan.final}`} stop={s} clock={clock} />
      ))}
      <Builder key={`cursor-${plan.final}`} plan={plan} clock={clock} />
    </>
  );
}

/** The cursor: it waits by each part, then crosses to the next, with a small press as it lands. */
function Builder({ plan, clock }: { plan: Plan; clock: MotionValue<number> }) {
  const from = { x: plan.w * 0.92, y: plan.h * 0.5 };
  const times = [0];
  const xs = [from.x];
  const ys = [from.y];
  const eases: ((p: number) => number)[] = [];
  for (const s of plan.stops) {
    times.push(s.at - TRAVEL, s.at);
    xs.push(xs[xs.length - 1], s.point.x);
    ys.push(ys[ys.length - 1], s.point.y);
    eases.push(hold, travel);
  }
  const x = useTransform(clock, times, xs, { ease: eases });
  const y = useTransform(clock, times, ys, { ease: eases });
  const opacity = useTransform(clock, [0, 120], [0, 1]);
  const scale = useTransform(clock, (t) => 1 - 0.16 * Math.max(0, 1 - Math.min(...plan.stops.map((s) => Math.abs(t - s.at - 20))) / 70));

  return (
    <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0" style={{ x, y, opacity }}>
      <motion.div className="origin-top-left" style={{ scale }}>
        <PointerArrow fill="#0E7C7B" stroke="#FFFFFF" />
      </motion.div>
      <NameTag bg="#0E7C7B" fg="#FFFFFF">
        {site.name}
      </NameTag>
    </motion.div>
  );
}

const corners = ["-top-[5px] -left-[5px]", "-top-[5px] -right-[5px]", "-bottom-[5px] -left-[5px]", "-right-[5px] -bottom-[5px]"];

/** The selection frame a part wears while it turns real. */
function Frame({ stop, clock }: { stop: Stop; clock: MotionValue<number> }) {
  const t = stop.at;
  const opacity = useTransform(clock, [t - 50, t + 42, t + 250, t + 410], [0, 1, 1, 0]);
  const { x, y, w, h } = stop.frame;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute border-[1.5px] border-[#0E9C9A]"
      style={{ left: x, top: y, width: w, height: h, opacity }}
    >
      {corners.map((c) => (
        <span key={c} className={`absolute size-2 border-[1.5px] border-[#0E9C9A] bg-pure-white ${c}`} />
      ))}
    </motion.div>
  );
}

const STAGGER = 0.028; // seconds between parts of the sketch
const DRAW = 0.3; // seconds for one line to draw

const stroke = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinecap: "round" as const };

function draw(delay: number, o = 1) {
  return {
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: o },
    transition: { pathLength: { duration: DRAW, ease, delay }, opacity: { duration: 0.1, delay } },
  };
}

/** One part of the wireframe: its lines draw in turn, then fade as the real part arrives. */
function Shape({ part, delay, clock }: { part: Part; delay: number; clock: MotionValue<number> }) {
  const opacity = useTransform(clock, [part.out, part.out + 220], [1, 0]);
  const { x, y, w, h } = part.box;
  const lines: React.ReactNode[] = [];
  const line = (key: string, x1: number, y1: number, x2: number, y2: number, width: number, o: number, d = delay) =>
    lines.push(<motion.line key={key} x1={x1} y1={y1} x2={x2} y2={y2} {...stroke} strokeWidth={width} {...draw(d, o)} />);
  const box = (key: string, bx: number, by: number, bw: number, bh: number, r: number, d = delay) =>
    lines.push(<motion.rect key={key} x={bx} y={by} width={bw} height={bh} rx={r} {...stroke} {...draw(d)} />);

  switch (part.kind) {
    case "nav":
      box("bar", x, y, w, h, h / 2);
      lines.push(<motion.circle key="logo" cx={x + h / 2} cy={y + h / 2} r={h * 0.28} {...stroke} {...draw(delay + 0.09)} />);
      if (w > 520) {
        for (let k = 0; k < 4; k++) {
          const lx = x + h * 1.4 + k * w * 0.1;
          line(`link-${k}`, lx, y + h / 2, lx + w * 0.06, y + h / 2, 3, 0.55, delay + 0.14 + k * 0.03);
        }
      }
      box("button", x + w - h * 2.9, y + h * 0.18, h * 2.3, h * 0.64, h * 0.32, delay + 0.18);
      break;
    case "status": {
      const name = Math.min(150, w * 0.35);
      box("name", x, y, name, h, h / 2);
      line("role", x + name + 16, y + h / 2, x + Math.min(w, 470), y + h / 2, 3, 0.35, delay + 0.09);
      break;
    }
    case "heading": {
      const t = Math.max(8, Math.min(18, h * 0.16));
      line("one", x + t / 2, y + h * 0.28, x + w * 0.78, y + h * 0.28, t, 0.85);
      line("two", x + t / 2, y + h * 0.72, x + w * 0.94, y + h * 0.72, t, 0.85, delay + 0.08);
      break;
    }
    case "flip":
      line("phrase", x + 4, y + h * 0.45, x + w * 0.62, y + h * 0.45, 8, 0.6);
      line("marks", x + 2, y + h * 0.7, x + w * 0.7, y + h * 0.7, 2, 0.3, delay + 0.06);
      break;
    case "text": {
      const n = Math.max(2, Math.min(4, Math.round(h / 28)));
      for (let k = 0; k < n; k++) {
        const ly = y + (h / n) * (k + 0.5);
        line(`line-${k}`, x, ly, x + w * (k === n - 1 ? 0.55 : 0.97), ly, 4, 0.4, delay + k * 0.05);
      }
      break;
    }
    case "facts":
      line("facts", x, y + h / 2, x + w * 0.56, y + h / 2, 3, 0.3);
      break;
    case "button": {
      const bw = Math.min(w, 190);
      const bh = Math.min(h, 44);
      box("button", x, y, bw, bh, bh / 2);
      line("label", x + 18, y + bh / 2, x + bw * 0.6, y + bh / 2, 4, 0.8, delay + 0.11);
      break;
    }
    case "image":
      box("frame", x, y, w, h, 24);
      line("down", x + 8, y + 8, x + w - 8, y + h - 8, 1.5, 0.35, delay + 0.11);
      line("up", x + w - 8, y + 8, x + 8, y + h - 8, 1.5, 0.35, delay + 0.17);
      break;
  }

  return <motion.g style={{ opacity }}>{lines}</motion.g>;
}
