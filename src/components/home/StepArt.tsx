"use client";

import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ease } from "@/lib/motion";

export type StepArtKind = "research" | "define" | "structure" | "ai" | "system" | "ux" | "web" | "visual" | "brand";

/**
 * Small line drawings for the How I work steps. Each one draws itself when its
 * card scrolls into view, then acts out its step once: a magnifier finds the
 * insight in the notes, a scribble straightens into an arrow on target, boxes
 * snap into a layout, a chat thinks and sparks, a component splits into
 * tokens and gets a check. The What I bring cards use the same system: a tap
 * on a phone button, a site whose results grow, an eye that looks and blinks,
 * a box that closes and gets its brand mark. Hovering the card plays it again. With reduced
 * motion the finished drawing shows, still.
 */
export function StepArt({ kind }: { kind: StepArtKind }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { amount: 0.8 });
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);

  // Each new entry into view, and each hover, remounts the drawing so it plays from the start
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (inView) setRun((r) => r + 1);
  }, [inView]);
  // Hovering the card it sits in, with a mouse, plays it again
  useEffect(() => {
    const card = ref.current?.closest("li");
    if (!card) return;
    const again = (e: PointerEvent) => {
      if (e.pointerType === "mouse") setRun((r) => r + 1);
    };
    card.addEventListener("pointerenter", again);
    return () => card.removeEventListener("pointerenter", again);
  }, []);

  const Art = arts[kind];
  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 96 64"
      className="h-16 w-24 overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {reduce ? <Art still /> : run > 0 ? <Art key={run} /> : null}
    </svg>
  );
}

type ArtProps = { still?: boolean };

/** Draw a stroke in, starting after `at` seconds. */
function draw(still: boolean | undefined, at: number, duration = 0.5, opacity = 1) {
  if (still) return { initial: false as const, animate: { pathLength: 1, opacity } };
  return {
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity },
    transition: { pathLength: { duration, ease, delay: at }, opacity: { duration: 0.01, delay: at } } as Transition,
  };
}

/** Animate to `to` from `from`, after `at` seconds; still shows the end state. */
function move<T extends Record<string, number | string | number[]>>(
  still: boolean | undefined,
  from: T,
  to: T,
  at: number,
  t: Transition = { duration: 0.5, ease },
) {
  const end = Object.fromEntries(Object.entries(to).map(([k, v]) => [k, Array.isArray(v) ? v[v.length - 1] : v]));
  if (still) return { initial: false as const, animate: end };
  return { initial: from, animate: to, transition: { ...t, delay: at } };
}

/** Research: a magnifier sweeps the notes and one line lights up as the finding. */
function Research({ still }: ArtProps) {
  return (
    <>
      <motion.rect x={14} y={6} width={50} height={52} rx={6} {...draw(still, 0)} />
      {[18, 28, 38, 48].map((y, i) => (
        <motion.path key={y} d={`M22 ${y}H${i === 3 ? 42 : 56}`} {...draw(still, 0.15 + i * 0.06, 0.35, 0.45)} />
      ))}
      {/* The finding */}
      <motion.path d="M22 28H56" strokeWidth={4} {...draw(still, 1.15, 0.35)} />
      <motion.g {...move(still, { x: -26, y: 6, opacity: 0 }, { x: [-26, 10, 4], y: [6, -6, 0], opacity: [0, 1, 1] }, 0.35, { duration: 1, ease, times: [0, 0.6, 1] })}>
        <circle cx={62} cy={30} r={10} />
        <path d="M69.5 37.5L78 46" strokeWidth={2.5} />
      </motion.g>
    </>
  );
}

/** Define: a tangle of ideas straightens out into one arrow on the target. */
function Define({ still }: ArtProps) {
  return (
    <>
      <motion.circle cx={72} cy={32} r={16} {...draw(still, 0, 0.5, 0.5)} />
      <motion.circle cx={72} cy={32} r={8} {...draw(still, 0.1, 0.4, 0.8)} />
      <motion.circle cx={72} cy={32} r={1.5} fill="currentColor" {...move(still, { scale: 0 }, { scale: 1 }, 0.3, { duration: 0.2 })} />
      {/* The scribble draws, then fades away as the arrow takes its place */}
      {!still && (
        <motion.path
          d="M8 40c6-18 14 10 18-6s-10-12-4 2 12 8 14-6"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
          transition={{ duration: 1.1, ease, times: [0, 0.55, 1], delay: 0.2 }}
        />
      )}
      <motion.path d="M10 32H54" {...draw(still, 1.05, 0.45)} />
      <motion.path d="M48 26L55 32L48 38" {...draw(still, 1.4, 0.25)} />
    </>
  );
}

/** Structure: blocks drop in and snap into a page layout. */
function Structure({ still }: ArtProps) {
  const drop = (i: number) => move(still, { y: -14, opacity: 0 }, { y: 0, opacity: 1 }, 0.35 + i * 0.12, { type: "spring", stiffness: 420, damping: 22 });
  return (
    <>
      <motion.rect x={10} y={4} width={76} height={56} rx={6} strokeDasharray="3 4" {...draw(still, 0, 0.5, 0.45)} />
      <motion.rect x={16} y={10} width={64} height={8} rx={2} {...drop(0)} />
      <motion.rect x={16} y={22} width={16} height={32} rx={2} {...drop(1)} />
      <motion.rect x={36} y={22} width={44} height={14} rx={2} {...drop(2)} />
      <motion.rect x={36} y={40} width={20} height={14} rx={2} {...drop(3)} />
      <motion.rect x={60} y={40} width={20} height={14} rx={2} fill="currentColor" fillOpacity={0.15} {...drop(4)} />
    </>
  );
}

/** Design for AI: a chat bubble thinks for a beat, then a spark answers. */
function Ai({ still }: ArtProps) {
  const dot = (i: number) =>
    still
      ? { initial: false as const, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 0 },
          animate: { opacity: [0, 1, 0.4, 1], y: [0, -3, 0, 0] },
          transition: { duration: 0.9, ease, delay: 0.5 + i * 0.12 },
        };
  return (
    <>
      <motion.path d="M12 10h44a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H30l-10 9v-9h-8a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" {...draw(still, 0, 0.6)} />
      {[24, 34, 44].map((x, i) => (
        <motion.circle key={x} cx={x} cy={26} r={2.2} fill="currentColor" stroke="none" {...dot(i)} />
      ))}
      <motion.path
        d="M78 22c1.5 6 3 7.5 9 9-6 1.5-7.5 3-9 9-1.5-6-3-7.5-9-9 6-1.5 7.5-3 9-9z"
        fill="currentColor"
        style={{ originX: "78px", originY: "31px" }}
        {...move(still, { scale: 0, rotate: -90, opacity: 0 }, { scale: [0, 1.25, 1], rotate: [-90, 10, 0], opacity: [0, 1, 1] }, 1.35, { duration: 0.5, ease, times: [0, 0.7, 1] })}
      />
      <motion.path d="M86 12v4M84 14h4" {...draw(still, 1.65, 0.2, 0.7)} />
    </>
  );
}

/** System and handoff: one component splits into tokens that stack up, then a check. */
function System({ still }: ArtProps) {
  const token = (i: number) =>
    move(still, { x: -40 + i * 0, y: 12 - i * 10, opacity: 0 }, { x: [-40, 0], y: [12 - i * 10, 0], opacity: [0, 1] }, 0.45 + i * 0.1, { duration: 0.55, ease });
  return (
    <>
      <motion.rect x={6} y={18} width={30} height={28} rx={5} {...draw(still, 0, 0.45)} />
      <motion.circle cx={14} cy={26} r={3} {...draw(still, 0.2, 0.3, 0.6)} />
      <motion.path d="M20 26H30M12 36H30" {...draw(still, 0.25, 0.3, 0.6)} />
      {[14, 28, 42].map((y, i) => (
        <motion.rect key={y} x={50} y={y - 4} width={22} height={8} rx={4} {...token(i)} />
      ))}
      <motion.circle cx={84} cy={32} r={8} {...draw(still, 1.05, 0.35)} />
      <motion.path d="M80.5 32.5l2.5 2.5 5-5.5" strokeWidth={2} {...draw(still, 1.3, 0.25)} />
    </>
  );
}

/** UX and UI design: a cursor glides in and taps the main button on a phone screen. */
function Ux({ still }: ArtProps) {
  return (
    <>
      <motion.rect x={26} y={2} width={34} height={60} rx={7} {...draw(still, 0, 0.55)} />
      <motion.path d="M38 7H48" {...draw(still, 0.25, 0.2, 0.6)} />
      {[16, 23, 30].map((y, i) => (
        <motion.path key={y} d={`M32 ${y}H${i === 2 ? 46 : 54}`} {...draw(still, 0.3 + i * 0.06, 0.3, 0.45)} />
      ))}
      <motion.rect x={32} y={44} width={22} height={9} rx={4.5} {...draw(still, 0.5, 0.35)} />
      {/* The tap: the button fills and a ring spreads from it */}
      <motion.rect x={32} y={44} width={22} height={9} rx={4.5} fill="currentColor" stroke="none" {...move(still, { opacity: 0 }, { opacity: 1 }, 1.3, { duration: 0.15 })} />
      {!still && (
        <motion.circle cx={46} cy={48.5} r={6} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: [0.4, 2.2], opacity: [0.8, 0] }} transition={{ duration: 0.6, ease, delay: 1.3 }} />
      )}
      <motion.g {...move(still, { x: 34, y: 14, opacity: 0 }, { x: [34, 0, 0, 0], y: [14, 0, 0, 0], scale: [1, 1, 0.85, 1], opacity: [0, 1, 1, 1] }, 0.45, { duration: 1, ease, times: [0, 0.7, 0.85, 1] })} style={{ originX: "47px", originY: "50px" }}>
        <path d="M46 49l0 13 3.5-3.5 2.5 5.5 2.5-1-2.5-5.5h5z" fill="var(--bg, #000)" />
      </motion.g>
    </>
  );
}

/** Web design: a browser opens on a results first page, and the results grow. */
function Web({ still }: ArtProps) {
  const bar = (i: number) =>
    move(still, { scaleY: 0 }, { scaleY: 1 }, 0.6 + i * 0.1, { type: "spring", stiffness: 300, damping: 20 });
  return (
    <>
      <motion.rect x={8} y={6} width={80} height={52} rx={6} {...draw(still, 0, 0.55)} />
      <motion.path d="M8 16H88" {...draw(still, 0.2, 0.35, 0.6)} />
      {[14, 20, 26].map((x, i) => (
        <motion.circle key={x} cx={x} cy={11} r={1.4} fill="currentColor" stroke="none" {...move(still, { opacity: 0 }, { opacity: 0.7 }, 0.3 + i * 0.05, { duration: 0.2 })} />
      ))}
      <motion.path d="M16 26H44" strokeWidth={3.5} {...draw(still, 0.35, 0.3)} />
      <motion.path d="M16 33H38" {...draw(still, 0.45, 0.25, 0.45)} />
      <motion.rect x={16} y={40} width={16} height={7} rx={3.5} {...draw(still, 0.5, 0.3)} />
      {/* Results, growing from the baseline */}
      {[
        [56, 10],
        [64, 16],
        [72, 24],
      ].map(([x, h], i) => (
        <motion.rect key={x} x={x} y={50 - h} width={5} height={h} rx={1} fill="currentColor" fillOpacity={0.15} style={{ originY: 1 }} {...bar(i)} />
      ))}
      <motion.path d="M54 42L62 36L70 30L80 22M75 22H80V27" {...draw(still, 1.0, 0.45)} />
    </>
  );
}

/** Visual communication: an eye opens, looks around and blinks; the message lands. */
function Visual({ still }: ArtProps) {
  return (
    <>
      <motion.g
        style={{ originX: "48px", originY: "32px" }}
        {...move(still, { scaleY: 1 }, { scaleY: [1, 1, 0.08, 1] }, 1.35, { duration: 0.35, ease, times: [0, 0.01, 0.5, 1] })}
      >
        <motion.path d="M10 32C20 16 34 10 48 10s28 6 38 22C76 48 62 54 48 54S20 48 10 32z" {...draw(still, 0, 0.6)} />
        <motion.g {...move(still, { x: 0 }, { x: [0, -9, 9, 0] }, 0.55, { duration: 0.8, ease, times: [0, 0.3, 0.7, 1] })}>
          <motion.circle cx={48} cy={32} r={12} {...draw(still, 0.3, 0.4)} />
          <motion.circle cx={48} cy={32} r={5} fill="currentColor" stroke="none" {...move(still, { scale: 0 }, { scale: 1 }, 0.45, { duration: 0.3, ease })} />
          <motion.circle cx={51} cy={29} r={1.5} fill="var(--bg, #000)" stroke="none" {...move(still, { opacity: 0 }, { opacity: 1 }, 0.6, { duration: 0.2 })} />
        </motion.g>
      </motion.g>
      {/* Sparks around the eye once it has seen */}
      {[
        "M48 0v4",
        "M22 6l2.5 3",
        "M74 6l-2.5 3",
      ].map((d, i) => (
        <motion.path key={d} d={d} {...draw(still, 1.75 + i * 0.05, 0.2, 0.7)} />
      ))}
    </>
  );
}

/** Branding and packaging: a box closes its flaps and the brand mark stamps on. */
function Brand({ still }: ArtProps) {
  return (
    <>
      {/* Box, front and side */}
      <motion.path d="M22 24L48 34V60L22 50Z" {...draw(still, 0, 0.45)} />
      <motion.path d="M48 34L74 24V50L48 60" {...draw(still, 0.12, 0.45)} />
      {/* Flaps fold shut */}
      <motion.path
        d="M22 24L48 14L74 24L48 34Z"
        {...draw(still, 0.4, 0.4, 0.6)}
      />
      <motion.path
        d="M22 24L10 16"
        style={{ originX: "22px", originY: "24px" }}
        {...(still ? { initial: false as const, animate: { opacity: 0 } } : { initial: { opacity: 0, rotate: 0 }, animate: { opacity: [0, 1, 1, 0], rotate: [0, 0, 40, 40] }, transition: { duration: 0.7, ease, delay: 0.5, times: [0, 0.2, 0.8, 1] } })}
      />
      <motion.path
        d="M74 24L86 16"
        style={{ originX: "74px", originY: "24px" }}
        {...(still ? { initial: false as const, animate: { opacity: 0 } } : { initial: { opacity: 0, rotate: 0 }, animate: { opacity: [0, 1, 1, 0], rotate: [0, 0, -40, -40] }, transition: { duration: 0.7, ease, delay: 0.55, times: [0, 0.2, 0.8, 1] } })}
      />
      {/* The mark stamps onto the front */}
      <motion.g
        style={{ originX: "35px", originY: "42px" }}
        {...move(still, { scale: 1.8, opacity: 0 }, { scale: [1.8, 0.9, 1], opacity: [0, 1, 1] }, 1.2, { duration: 0.4, ease, times: [0, 0.7, 1] })}
      >
        <circle cx={35} cy={42} r={6} fill="currentColor" fillOpacity={0.15} />
        <path d="M32.5 42.5l2 2 3.5-4" strokeWidth={1.75} />
      </motion.g>
    </>
  );
}

const arts: Record<StepArtKind, (p: ArtProps) => React.ReactNode> = {
  research: Research,
  define: Define,
  structure: Structure,
  ai: Ai,
  system: System,
  ux: Ux,
  web: Web,
  visual: Visual,
  brand: Brand,
};
