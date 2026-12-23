"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useReduced } from "@/lib/hooks";
import { useIntroDone } from "@/lib/intro";

/** The kinds of product I’ve designed, one page at a time. */
const owns = ["meeting apps", "video dubbing tools", "call review software", "case management software", "design systems"];

/**
 * A small desk calendar under the hero heading that flips through what I
 * own. A new page swings down over the rings every few seconds; hovering or
 * focusing it holds the page, and a click or tap turns to the next one.
 * Reduced motion: no automatic turning and no swing.
 */
export function HeroFlip() {
  const reduced = useReduced();
  const ready = useIntroDone();
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (reduced || held || !ready) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % owns.length), 2800);
    return () => window.clearInterval(id);
  }, [reduced, held, ready]);

  const next = () => setI((x) => (x + 1) % owns.length);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="caption-1 text-muted">I’ve designed</span>
      <button
        type="button"
        onClick={next}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        aria-label={`${owns[i]}. Show the next one`}
        className="group relative inline-grid cursor-pointer [perspective:700px]"
      >
        {/* Rings along the top of the calendar */}
        <span aria-hidden className="absolute -top-1.5 inset-x-4 z-20 flex justify-between">
          {Array.from({ length: 8 }, (_, k) => (
            <span key={k} className="h-3 w-1.5 rounded-full border border-black/20 bg-white" />
          ))}
        </span>
        {/* Every page in the same cell, hidden, so the calendar keeps the width of the longest */}
        {owns.map((o) => (
          <span key={o} aria-hidden className="heading-6 invisible col-start-1 row-start-1 px-4 pt-3 pb-2 pr-14">
            {o}
          </span>
        ))}
        {/* The page underneath shows through while the new one swings down */}
        <span aria-hidden className="col-start-1 row-start-1 translate-y-1 rounded-xl bg-white/70" />
        <AnimatePresence initial={false}>
          <motion.span
            key={owns[i]}
            aria-hidden
            className="heading-6 col-start-1 row-start-1 flex items-end justify-between gap-3 rounded-xl bg-white px-4 pt-3 pb-2 text-left text-black shadow-[0_10px_24px_rgba(0,0,0,0.25)] [transform-origin:top] [backface-visibility:hidden]"
            initial={reduced ? false : { rotateX: -100, opacity: 0.4 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.2, delay: 0.35 } }}
            transition={{ type: "spring", stiffness: 170, damping: 18 }}
          >
            {owns[i]}
            <span className="caption-4 text-black/50 tabular-nums">
              {String(i + 1).padStart(2, "0")} / {String(owns.length).padStart(2, "0")}
            </span>
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}
