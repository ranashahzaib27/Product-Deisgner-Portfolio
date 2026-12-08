"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { markIntroDone, useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";
import { projects } from "@/lib/projects";

const MIN_MS = 1000; // never shorter than this, so the motion reads
const MAX_MS = 1500; // never longer than this, loaded or not

/**
 * Opening intro: the portfolio's card deck in miniature. Six project cards
 * deal into a fan and ripple, a counter runs to 100 against real load
 * progress, then the cards gather and the curtain lifts into the hero.
 */
export function Intro() {
  const introDone = useIntroDone();
  const [phase, setPhase] = useState<"in" | "gather" | "out">("in");
  const [count, setCount] = useState(0);
  const progress = useMotionValue(0);
  const line = useTransform(progress, (v) => v / 100);
  const finished = useRef(false);

  useEffect(() => {
    if (introDone) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const start = performance.now();

    const unsub = progress.on("change", (v) => setCount(Math.round(v)));
    // Run to 90 while the page settles, then to 100 once it has loaded
    const toNinety = animate(progress, 90, { duration: 0.9, ease });

    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      setTimeout(() => {
        animate(progress, 100, { duration: 0.25, ease });
        setTimeout(() => setPhase("gather"), 250);
        setTimeout(() => {
          setPhase("out");
          root.style.overflow = prevOverflow;
          markIntroDone();
        }, 520);
      }, wait);
    };

    const loaded = () => Promise.all([document.fonts?.ready, new Promise((r) => (document.readyState === "complete" ? r(null) : window.addEventListener("load", () => r(null), { once: true })))]);
    loaded().then(finish);
    const cap = setTimeout(finish, MAX_MS - 520);

    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.metaKey || e.ctrlKey)) return;
      finished.current = true;
      setPhase("out");
      root.style.overflow = prevOverflow;
      markIntroDone();
    };
    window.addEventListener("keydown", skip, { once: true });

    return () => {
      unsub();
      toNinety.stop();
      clearTimeout(cap);
      window.removeEventListener("keydown", skip);
      root.style.overflow = prevOverflow;
    };
  }, [introDone, progress]);

  const cards = projects.slice(0, 6);
  const mid = (cards.length - 1) / 2;

  return (
    <AnimatePresence>
      {!introDone && phase !== "out" && (
        <motion.div
          key="intro"
          className="intro fixed inset-0 z-[200] flex flex-col overflow-hidden bg-black text-fg"
          initial={false}
          exit={{ y: "-100%", transition: { duration: 0.7, ease } }}
          onPointerDown={() => {
            if (phase === "in") {
              finished.current = true;
              setPhase("out");
              document.documentElement.style.overflow = "";
              markIntroDone();
            }
          }}
        >
          <div className="flex items-center justify-between p-6">
            <span className="caption-1 text-muted">Portfolio</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                finished.current = true;
                setPhase("out");
                document.documentElement.style.overflow = "";
                markIntroDone();
              }}
              className="caption-1 inline-flex min-h-11 items-center rounded-full px-4 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
            >
              Skip intro
            </button>
          </div>

          {/* The deck in miniature */}
          <div aria-hidden className="relative flex flex-1 items-center justify-center">
            <motion.div
              className="relative h-28 w-20"
              animate={phase === "gather" ? { scale: 1.1 } : { scale: 1 }}
              transition={{ duration: 0.3, ease }}
            >
              {cards.map((p, i) => {
                const k = i - mid;
                const fanned = { x: k * 28, y: Math.abs(k) * 5, rotate: k * 7, opacity: 1, scale: 1 };
                const gathered = { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 };
                return (
                  <motion.span
                    key={p.slug}
                    className="absolute inset-0 rounded-xl border border-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.6)]"
                    style={{ backgroundColor: p.color, zIndex: i }}
                    initial={{ x: 0, y: 60, rotate: 0, opacity: 0, scale: 0.9 }}
                    animate={
                      phase === "in"
                        ? {
                            ...fanned,
                            // one ripple across the fan after it lands
                            y: [60, fanned.y, fanned.y, fanned.y - 12, fanned.y],
                          }
                        : gathered
                    }
                    transition={
                      phase === "in"
                        ? {
                            duration: 1.1,
                            delay: i * 0.06,
                            ease,
                            y: { duration: 1.1, delay: i * 0.06, times: [0, 0.45, 0.6, 0.75, 1], ease },
                          }
                        : { duration: 0.3, ease }
                    }
                  />
                );
              })}
            </motion.div>
          </div>

          <motion.div
            className="flex items-end justify-between gap-6 p-6 sm:p-10"
            animate={phase === "gather" ? { y: 16, opacity: 0 } : { y: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease }}
          >
            <div className="overflow-hidden">
              <motion.p
                className="heading-5 sm:heading-4"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: 0.25, ease }}
              >
                Shahzaib Ijaz
              </motion.p>
              <motion.p
                className="body-6 mt-1 text-muted"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.45, ease }}
              >
                Senior product and graphic designer
              </motion.p>
            </div>
            <p className="heading-3 sm:heading-1 tabular-nums" aria-hidden>
              {String(count).padStart(2, "0")}
            </p>
          </motion.div>

          {/* Progress hairline */}
          <motion.span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-white"
            style={{ scaleX: line }}
          />
          <span className="sr-only" role="status">
            Loading the portfolio
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
