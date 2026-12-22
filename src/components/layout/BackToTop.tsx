"use client";

import { ArrowUp } from "@phosphor-icons/react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useState } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";

const R = 20;

/**
 * A round button above "Quick view" that takes you back to the top. Its ring
 * fills as you scroll down the page, so it also says how far you are. It
 * shows once you are a screen and a half down.
 */
export function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const ring = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [shown, setShown] = useState(false);
  const lenis = useLenis();
  const reduced = useReduced();

  useMotionValueEvent(scrollY, "change", (y) => {
    const on = y > window.innerHeight * 1.5;
    setShown((s) => (s === on ? s : on));
  });

  const top = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <AnimatePresence>
      {shown && (
        <motion.button
          type="button"
          onClick={top}
          aria-label="Back to top"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 12 }}
          transition={{ duration: 0.35, ease }}
          className="group fixed right-3 bottom-[4.5rem] z-40 inline-flex size-12 items-center justify-center rounded-full border border-surface-3 bg-surface-1/90 text-fg shadow-[0_16px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-colors hover:bg-surface-3 sm:right-6 sm:bottom-24 print:hidden"
        >
          <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
            <circle cx="24" cy="24" r={R} fill="none" strokeWidth="2" className="stroke-surface-3" />
            <motion.circle
              cx="24"
              cy="24"
              r={R}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              className="stroke-fg"
              style={{ pathLength: ring }}
            />
          </svg>
          <ArrowUp size={18} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
