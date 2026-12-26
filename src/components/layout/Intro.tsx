"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, animate, type MotionValue } from "framer-motion";
import { withBase } from "@/lib/base";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { markIntroDone, setHandoff, useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";
import { site } from "@/lib/site";

const MIN_MS = 1200; // long enough for the whole sketch to draw
const CAP_MS = 1700; // leave by now, loaded or not
const FRAMES = 36; // turns in /images/mascot-logo.webp
const FLY = 0.7; // seconds from the stage to the nav
const DRAW = 0.5; // seconds for one shape to draw
const STEP = 0.055; // seconds between shapes

type Box = { x: number; y: number; w: number; h: number };
type Part = { kind: "nav" | "status" | "heading" | "text" | "button" | "card" | "image"; box: Box };

const labels: Partial<Record<Part["kind"], string>> = {
  nav: "Navigation",
  heading: "Heading",
  text: "Intro",
  button: "Button",
  card: "Proof",
  image: "Portrait",
};

/**
 * Opening intro: every screen starts as a wireframe. While the page loads, the
 * hero draws itself as a sketch on an empty stage, box by box, in the exact
 * places the real nav, heading, text, button, proof cards and portrait sit,
 * each with a small spec label. When the page is ready the sketch dissolves
 * into the finished design underneath, and the mascot flies up into its place
 * as the nav logo. It plays on the home page only, so a link to a case study
 * or the resume opens straight away. Screens where the hero cannot be measured
 * draw a general layout instead.
 */
export function Intro() {
  const introDone = useIntroDone();
  const [phase, setPhase] = useState<"in" | "fly" | "out">("in");
  const [parts, setParts] = useState<Part[] | null>(null);
  const [size, setSize] = useState({ w: 1440, h: 900 });
  const progress = useMotionValue(0);
  const line = useTransform(progress, (v) => v / 100);
  const finished = useRef(false); // the exit has started, by finishing or skipping
  const scheduled = useRef(false); // the page is ready and the exit is queued

  // The mascot: one slow turn on stage, one more in flight
  const mascot = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const turn = useMotionValue(0);
  const stripX = useTransform(turn, (t) => {
    const f = ((Math.round(t * FRAMES) % FRAMES) + FRAMES) % FRAMES;
    return `${(-f * 100) / FRAMES}%`;
  });

  // Measure the real page under the stage, so the sketch lines up with it
  useLayoutEffect(() => {
    if (introDone) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect = (el: Element | null): Box | null => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.top < 0 || r.bottom > h - 96) return null;
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    };
    const found: Part[] = [];
    const one = (kind: Part["kind"]) => {
      const box = rect(document.querySelector(`[data-wire="${kind}"]`));
      if (box) found.push({ kind, box });
    };
    one("nav");
    one("status");
    one("heading");
    one("text");
    one("button");
    document
      .querySelectorAll('[data-wire="card"]')
      .forEach((el, i) => {
        const box = i < 3 ? rect(el) : null;
        if (box) found.push({ kind: "card", box });
      });
    one("image");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSize({ w, h });
    setParts(found.length >= 4 ? found : general(w, h, found));
  }, [introDone]);

  useEffect(() => {
    if (introDone) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const start = performance.now();
    const timers: ReturnType<typeof setTimeout>[] = [];

    const toNinety = animate(progress, 90, { duration: 1, ease });
    const spin = animate(turn, 1, { duration: MIN_MS / 1000, ease: [0.45, 0, 0.25, 1] });

    const fly = () => {
      if (finished.current) return;
      finished.current = true;
      const from = mascot.current?.getBoundingClientRect();
      const to = document.querySelector("[data-nav-mascot]")?.getBoundingClientRect();
      root.style.overflow = prevOverflow;
      if (!from || !to || to.width === 0) {
        setPhase("out");
        markIntroDone();
        return;
      }
      spin.stop();
      setHandoff("flying");
      setPhase("fly");
      markIntroDone(); // the sketch dissolves and the hero settles while the mascot is in the air

      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      // x eases in and out while y leads, so the path bows into an arc
      animate(x, dx, { duration: FLY, ease: [0.65, 0, 0.35, 1] });
      animate(y, dy, { duration: FLY, ease: [0.3, 0.8, 0.4, 1] });
      animate(scale, to.width / from.width, { duration: FLY, ease: [0.65, 0, 0.35, 1] });
      animate(turn, 2, { duration: FLY, ease: [0.45, 0, 0.2, 1] }).then(() => {
        setHandoff("landed");
        setPhase("out");
      });
    };

    const finish = () => {
      if (scheduled.current) return;
      scheduled.current = true;
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      timers.push(
        setTimeout(() => {
          toNinety.stop();
          animate(progress, 100, { duration: 0.2, ease });
          timers.push(setTimeout(fly, 220));
        }, wait),
      );
    };

    const loaded = () =>
      Promise.all([
        document.fonts?.ready,
        new Promise((r) => (document.readyState === "complete" ? r(null) : window.addEventListener("load", () => r(null), { once: true }))),
      ]);
    loaded().then(finish);
    timers.push(setTimeout(finish, CAP_MS));

    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.metaKey || e.ctrlKey)) return;
      if (finished.current) return;
      finished.current = true;
      timers.forEach(clearTimeout);
      setPhase("out");
      root.style.overflow = prevOverflow;
      markIntroDone();
    };
    window.addEventListener("keydown", skip, { once: true });

    return () => {
      toNinety.stop();
      spin.stop();
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
      root.style.overflow = prevOverflow;
    };
  }, [introDone, progress, x, y, scale, turn]);

  const skipNow = () => {
    if (finished.current) return;
    finished.current = true;
    setPhase("out");
    document.documentElement.style.overflow = "";
    markIntroDone();
  };

  const stageOn = !introDone && phase === "in";
  const mascotOn = phase === "fly" || stageOn;

  return (
    <>
      <AnimatePresence>
        {stageOn && (
          <motion.div
            key="intro"
            className="intro fixed inset-0 z-[200] overflow-hidden bg-black text-fg"
            initial={false}
            exit={{ opacity: 0, transition: { duration: 0.6, ease } }}
            onPointerDown={skipNow}
          >
            {/* A faint layout grid behind the sketch, like a fresh artboard */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,var(--ink)_1px,transparent_1px),linear-gradient(to_bottom,var(--ink)_1px,transparent_1px)] [background-size:48px_48px]"
            />

            {parts && <Sketch parts={parts} w={size.w} h={size.h} />}

            {/* Name block, bottom left, with a slot the mascot sits in */}
            <div className="absolute bottom-6 left-6 flex items-center gap-3">
              <div className="size-12" />
              <div>
                <p className="title-3 text-fg">{site.name}</p>
                <p className="caption-2 text-muted">Sketching the page</p>
              </div>
            </div>

            <div className="absolute right-6 bottom-6 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  skipNow();
                }}
                className="caption-1 inline-flex min-h-11 items-center rounded-full px-4 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
              >
                Skip intro
              </button>
              <Count progress={progress} />
            </div>
            <motion.span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-px origin-left bg-white"
              style={{ scaleX: line }}
            />
            <span className="sr-only" role="status">
              Loading the portfolio
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The mascot, on its own layer so it can leave the stage and fly to the nav */}
      {mascotOn && (
        <div
          aria-hidden
          data-flying={phase === "fly" ? "" : undefined}
          className="intro-mascot pointer-events-none fixed inset-0 z-[201]"
        >
          <div className="absolute bottom-6 left-6 size-12">
            <motion.div
              className="size-full"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 20 }}
            >
              <motion.div ref={mascot} className="relative size-full overflow-hidden" style={{ x, y, scale }}>
                <motion.img
                  src={withBase("/images/mascot-logo.webp")}
                  alt=""
                  width={FRAMES * 96}
                  height={96}
                  className="block h-full max-w-none"
                  style={{ width: `${FRAMES * 100}%`, x: stripX }}
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      )}
    </>
  );
}

/** A plain page layout for screens without the hero: nav, heading, text, button and an image. */
function general(w: number, h: number, have: Part[]): Part[] {
  const nav = have.find((p) => p.kind === "nav");
  const pad = Math.max(24, (w - 1152) / 2 + 24);
  const wide = w >= 1024;
  const inner = w - pad * 2;
  const col = wide ? Math.min(560, inner * 0.5 - 24) : inner;
  const top = h * (wide ? 0.28 : 0.2);
  const out: Part[] = [];
  out.push(nav ?? { kind: "nav", box: { x: w / 2 - Math.min(360, w / 2 - 12), y: 16, w: Math.min(720, w - 24), h: 54 } });
  out.push({ kind: "heading", box: { x: pad, y: top, w: col, h: wide ? 128 : 96 } });
  out.push({ kind: "text", box: { x: pad, y: top + (wide ? 160 : 120), w: col, h: 84 } });
  out.push({ kind: "button", box: { x: pad, y: top + (wide ? 272 : 228), w: 168, h: 44 } });
  if (wide) out.push({ kind: "image", box: { x: w - pad - inner * 0.42, y: top - 40, w: inner * 0.42, h: Math.min(440, h * 0.5) } });
  else out.push({ kind: "image", box: { x: pad, y: top + 300, w: col, h: Math.min(220, h - top - 380) } });
  return out.filter((p) => p.box.h > 20);
}

/** The wireframe itself: every part draws its lines in turn, then its label appears. */
function Sketch({ parts, w, h }: { parts: Part[]; w: number; h: number }) {
  return (
    <svg aria-hidden className="absolute inset-0 size-full" viewBox={`0 0 ${w} ${h}`} fill="none">
      {parts.map((p, i) => (
        <Shape key={i} part={p} vw={w} delay={0.15 + i * STEP} />
      ))}
    </svg>
  );
}

const stroke = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const };

function draw(delay: number, o = 1) {
  return {
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: o },
    transition: { pathLength: { duration: DRAW, ease, delay }, opacity: { duration: 0.1, delay } },
  };
}

function Shape({ part, delay, vw }: { part: Part; delay: number; vw: number }) {
  const { x, y, w, h } = part.box;
  const label = labels[part.kind];
  // What the label reports and where it sits: the size of what is drawn, above it,
  // except the heading, whose label sits at the end of its first line
  const bw = part.kind === "button" ? Math.min(w, 180) : w;
  const bh = part.kind === "button" ? Math.min(h, 48) : h;
  const side = part.kind === "heading" && x + w * 0.78 + 160 < vw;
  const lx = side ? x + w * 0.78 + 24 : x;
  const ly = part.kind === "nav" ? y + h + 18 : side ? y + h * 0.28 + 4 : y - 8;
  const lines: React.ReactNode[] = [];
  const bar = (x1: number, yy: number, len: number, width: number, d: number, o = 0.55) => (
    <motion.line
      key={`${x1}-${yy}`}
      x1={x1}
      y1={yy}
      x2={x1 + len}
      y2={yy}
      stroke="var(--ink)"
      strokeWidth={width}
      strokeLinecap="round"
      {...draw(d, o)}
    />
  );

  switch (part.kind) {
    case "nav":
      lines.push(<motion.rect key="r" x={x} y={y} width={w} height={h} rx={h / 2} {...stroke} {...draw(delay)} />);
      lines.push(<motion.circle key="c" cx={x + h / 2} cy={y + h / 2} r={h * 0.28} {...stroke} {...draw(delay + 0.1)} />);
      if (w > 520) for (let k = 0; k < 4; k++) lines.push(bar(x + h * 1.4 + k * w * 0.1, y + h / 2, w * 0.06, 3, delay + 0.15 + k * 0.03));
      lines.push(
        <motion.rect key="b" x={x + w - h * 2.9} y={y + h * 0.18} width={h * 2.3} height={h * 0.64} rx={h * 0.32} {...stroke} {...draw(delay + 0.2)} />,
      );
      break;
    case "status":
      {
        const ph = Math.min(h, 28);
        lines.push(<motion.rect key="r" x={x} y={y} width={Math.min(150, w * 0.35)} height={ph} rx={ph / 2} {...stroke} {...draw(delay)} />);
        lines.push(bar(x + Math.min(150, w * 0.35) + 16, y + ph / 2, Math.min(300, w * 0.45), 3, delay + 0.1, 0.35));
      }
      break;
    case "heading": {
      const t = Math.max(8, Math.min(18, h * 0.16));
      lines.push(bar(x + t / 2, y + h * 0.28, w * 0.78, t, delay, 0.85));
      lines.push(bar(x + t / 2, y + h * 0.72, w * 0.94, t, delay + 0.08, 0.85));
      break;
    }
    case "text": {
      const n = Math.max(2, Math.min(4, Math.round(h / 28)));
      for (let k = 0; k < n; k++) lines.push(bar(x, y + (h / n) * (k + 0.5), w * (k === n - 1 ? 0.55 : 0.97), 4, delay + k * 0.05, 0.4));
      break;
    }
    case "button":
      lines.push(<motion.rect key="r" x={x} y={y} width={Math.min(w, 180)} height={Math.min(h, 48)} rx={Math.min(h, 48) / 2} {...stroke} {...draw(delay)} />);
      lines.push(bar(x + 18, y + Math.min(h, 48) / 2, Math.min(w, 180) * 0.5, 4, delay + 0.12, 0.8));
      break;
    case "card":
      lines.push(<motion.rect key="r" x={x} y={y} width={w} height={h} rx={16} {...stroke} {...draw(delay)} />);
      lines.push(bar(x + 16, y + h * 0.3, w * 0.4, 10, delay + 0.1, 0.8));
      lines.push(bar(x + 16, y + h * 0.55, w * 0.6, 3, delay + 0.14, 0.4));
      lines.push(bar(x + 16, y + h * 0.76, w * 0.35, 3, delay + 0.18, 0.4));
      break;
    case "image":
      lines.push(<motion.rect key="r" x={x} y={y} width={w} height={h} rx={24} {...stroke} {...draw(delay)} />);
      lines.push(<motion.line key="a" x1={x + 8} y1={y + 8} x2={x + w - 8} y2={y + h - 8} {...stroke} {...draw(delay + 0.12, 0.35)} />);
      lines.push(<motion.line key="b" x1={x + w - 8} y1={y + 8} x2={x + 8} y2={y + h - 8} {...stroke} {...draw(delay + 0.18, 0.35)} />);
      break;
  }

  return (
    <g>
      {lines}
      {label && part.kind !== "card" && !(part.kind === "heading" && !side) && (
        <motion.text
          x={lx}
          y={ly}
          fill="var(--muted)"
          fontSize={12}
          fontFamily="var(--font-geist-sans), ui-sans-serif, system-ui"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease, delay: delay + DRAW * 0.7 }}
        >
          {label} · {Math.round(bw)} × {Math.round(bh)}
        </motion.text>
      )}
    </g>
  );
}

/** The counter, in its own component so only it re-renders as it ticks. */
function Count({ progress }: { progress: MotionValue<number> }) {
  const [n, setN] = useState(0);
  useEffect(() => progress.on("change", (v) => setN(Math.round(v))), [progress]);
  return (
    <p aria-hidden className="caption-1 w-8 text-right tabular-nums text-muted">
      {String(n).padStart(3, "0")}
    </p>
  );
}
