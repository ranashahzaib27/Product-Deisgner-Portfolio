"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { markIntroDone, setHandoff, useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";

const MIN_MS = 800; // never shorter than this, so the light has time to come up
const CAP_MS = 950; // start the hand-off by now, loaded or not
const FRAMES = 36; // turns in /images/mascot-logo.webp
const FLY = 0.65; // seconds from the stage to the nav

/**
 * Opening intro, lights on. The mascot stands in the dark while the page
 * loads; the light comes up on it with the counter. At 100 the stage fades,
 * the hero rises behind it, and the mascot spins up into its place as the
 * nav logo, which takes over when it lands.
 */
export function Intro() {
  const introDone = useIntroDone();
  const [phase, setPhase] = useState<"in" | "fly" | "out">("in");
  const [count, setCount] = useState(0);
  const progress = useMotionValue(0);
  const line = useTransform(progress, (v) => v / 100);
  const lit = useTransform(progress, [0, 100], [0, 1]);
  const pool = useTransform(progress, [0, 100], [0, 0.55]);
  const finished = useRef(false);

  // The flight
  const mascot = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const turn = useMotionValue(0);
  const stripX = useTransform(turn, (t) => {
    const f = ((Math.round(t * FRAMES) % FRAMES) + FRAMES) % FRAMES;
    return `${(-f * 100) / FRAMES}%`;
  });

  useEffect(() => {
    if (introDone) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const start = performance.now();
    const timers: ReturnType<typeof setTimeout>[] = [];

    const unsub = progress.on("change", (v) => setCount(Math.round(v)));
    // Run to 90 while the page settles, then to 100 once it has loaded
    const toNinety = animate(progress, 90, { duration: 0.75, ease });

    const fly = () => {
      const from = mascot.current?.getBoundingClientRect();
      const to = document.querySelector("[data-nav-mascot]")?.getBoundingClientRect();
      root.style.overflow = prevOverflow;
      if (!from || !to || to.width === 0) {
        // Nowhere to land: just lift the stage
        setPhase("out");
        markIntroDone();
        return;
      }
      setHandoff("flying");
      setPhase("fly");
      markIntroDone(); // the hero starts rising while the mascot is in the air

      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      // x eases in and out while y leads, so the path bows up into an arc
      animate(x, dx, { duration: FLY, ease: [0.65, 0, 0.35, 1] });
      animate(y, dy, { duration: FLY, ease: [0.3, 0.8, 0.4, 1] });
      animate(scale, to.width / from.width, { duration: FLY, ease: [0.65, 0, 0.35, 1] });
      animate(turn, 1, { duration: FLY, ease: [0.45, 0, 0.2, 1] }).then(() => {
        setHandoff("landed");
        setPhase("out");
      });
    };

    const finish = () => {
      if (finished.current) return;
      finished.current = true;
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
      setPhase("out");
      root.style.overflow = prevOverflow;
      markIntroDone();
    };
    window.addEventListener("keydown", skip, { once: true });

    return () => {
      unsub();
      toNinety.stop();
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
            className="intro fixed inset-0 z-[200] flex flex-col overflow-hidden bg-black text-fg"
            initial={false}
            exit={{ opacity: 0, transition: { duration: 0.45, ease } }}
            onPointerDown={skipNow}
          >
            <div className="flex items-center justify-between p-6">
              <span className="caption-1 text-muted">Portfolio</span>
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
            </div>

            <div className="flex-1" />

            <motion.div
              className="flex items-end justify-between gap-6 p-6 sm:p-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, ease, delay: 0.1 }}
            >
              <div className="overflow-hidden">
                <motion.p
                  className="heading-5 sm:heading-4"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.25, ease }}
                >
                  Shahzaib
                </motion.p>
                <motion.p
                  className="body-6 mt-1 text-muted"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.45, ease }}
                >
                  Product and UX/UI designer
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

      {/* The mascot, on its own layer so it can leave the stage and fly to the nav */}
      {mascotOn && (
        <div
          aria-hidden
          data-flying={phase === "fly" ? "" : undefined}
          className="intro-mascot pointer-events-none fixed inset-0 z-[201] flex items-center justify-center"
        >
          <motion.div
            className="relative"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
          >
            {/* the pool of light on the floor, it brightens with the counter and stays behind */}
            <motion.span
              className="absolute -bottom-2 left-1/2 h-6 w-48 -translate-x-1/2 rounded-full bg-white blur-2xl"
              style={{ opacity: pool }}
              animate={phase === "fly" ? { opacity: 0 } : undefined}
              transition={{ duration: 0.3, ease }}
            />
            <motion.div
              ref={mascot}
              className="relative size-40 sm:size-48"
              style={{ x, y, scale }}
            >
              {/* in the dark */}
              <span className="absolute inset-0 overflow-hidden">
                <motion.img
                  src="/images/mascot-logo.webp"
                  alt=""
                  width={FRAMES * 96}
                  height={96}
                  className="block h-full max-w-none [filter:brightness(0.18)]"
                  style={{ width: `${FRAMES * 100}%`, x: stripX }}
                />
              </span>
              {/* the light comes up */}
              <motion.span className="absolute inset-0 overflow-hidden" style={{ opacity: phase === "fly" ? 1 : lit }}>
                <motion.img
                  src="/images/mascot-logo.webp"
                  alt=""
                  width={FRAMES * 96}
                  height={96}
                  className="block h-full max-w-none"
                  style={{ width: `${FRAMES * 100}%`, x: stripX }}
                />
              </motion.span>
            </motion.div>
          </motion.div>
        </div>
      )}
    </>
  );
}
