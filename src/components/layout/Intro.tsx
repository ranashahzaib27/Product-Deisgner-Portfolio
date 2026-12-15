"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, animate, type MotionValue } from "framer-motion";
import { withBase } from "@/lib/base";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { markIntroDone, setHandoff, useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";
import { site } from "@/lib/site";

const MIN_MS = 1250; // long enough to read the three lines once they settle
const CAP_MS = 1700; // leave by now, loaded or not
const FRAMES = 36; // turns in /images/mascot-logo.webp
const FLY = 0.7; // seconds from the stage to the nav
const curtain = [0.76, 0, 0.24, 1] as const;

const lines = [site.name, "Product and UX/UI designer", `Based in ${site.location}`];
const glyphs = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=/<>?";

/**
 * Opening intro. A small mascot turns once in the middle of a black stage
 * while three short lines decode out of random characters, one after the
 * other. When the page is ready the stage lifts like a curtain, and the
 * mascot flies up into its place as the nav logo.
 */
export function Intro() {
  const introDone = useIntroDone();
  const [phase, setPhase] = useState<"in" | "fly" | "out">("in");
  const progress = useMotionValue(0);
  const line = useTransform(progress, (v) => v / 100);
  const finished = useRef(false);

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

  useEffect(() => {
    if (introDone) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const start = performance.now();
    const timers: ReturnType<typeof setTimeout>[] = [];

    const toNinety = animate(progress, 90, { duration: 1.1, ease });
    const spin = animate(turn, 1, { duration: MIN_MS / 1000, ease: [0.45, 0, 0.25, 1] });

    const fly = () => {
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
      markIntroDone(); // the curtain lifts and the hero rises while the mascot is in the air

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
      if (finished.current) return;
      finished.current = true;
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      timers.push(
        setTimeout(() => {
          toNinety.stop();
          animate(progress, 100, { duration: 0.2, ease });
          timers.push(setTimeout(fly, 200));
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
            exit={{ y: "-100%", transition: { duration: 0.8, ease: curtain } }}
            onPointerDown={skipNow}
          >
            <Column>
              {lines.map((text, i) => (
                <Decode
                  key={text}
                  text={text}
                  delay={0.2 + i * 0.16}
                  className={i === 0 ? "heading-6 text-fg" : "body-6 mt-1 text-muted"}
                />
              ))}
            </Column>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                skipNow();
              }}
              className="caption-1 absolute top-6 right-6 inline-flex min-h-11 items-center rounded-full px-4 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
            >
              Skip intro
            </button>
            <Count progress={progress} />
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
          <Column
            mascot={
              <motion.div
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
            }
          >
            {/* an invisible copy of the lines, so the mascot sits exactly in its slot */}
            <div className="invisible">
              {lines.map((t, i) => (
                <p key={t} className={i === 0 ? "heading-6" : "body-6 mt-1"}>
                  {t}
                </p>
              ))}
            </div>
          </Column>
        </div>
      )}
    </>
  );
}

/** The centred column both layers share: a mascot slot above the lines. */
function Column({ mascot, children }: { mascot?: ReactNode; children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center">
        <div className="size-20 sm:size-24 [&>div]:size-full">{mascot}</div>
        <div className="mt-8 flex flex-col items-start">{children}</div>
      </div>
    </div>
  );
}

/** The counter, in its own component so only it re-renders as it ticks. */
function Count({ progress }: { progress: MotionValue<number> }) {
  const [n, setN] = useState(0);
  useEffect(() => progress.on("change", (v) => setN(Math.round(v))), [progress]);
  return (
    <p aria-hidden className="caption-1 absolute right-6 bottom-6 tabular-nums text-muted">
      {String(n).padStart(3, "0")}
    </p>
  );
}

/**
 * Text that decodes out of random characters. Letters settle left to right
 * while a short run of noise leads ahead of them. Spaces stay spaces so the
 * line keeps its shape.
 */
function Decode({ text, delay, className }: { text: string; delay: number; className: string }) {
  const [out, setOut] = useState("");
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const t0 = performance.now() + delay * 1000;
    const settle = 520; // ms for the whole line to settle
    const tick = (now: number) => {
      const t = now - t0;
      if (t < 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (t >= settle) {
        setOut(text);
        return;
      }
      // swap the random letters about every 45ms, not every frame
      if (now - last > 45) {
        last = now;
        const done = Math.floor((t / settle) * text.length);
        const shown = Math.min(text.length, done + 6);
        let s = "";
        for (let i = 0; i < shown; i++) {
          const c = text[i];
          s += i < done || c === " " ? c : glyphs[(Math.random() * glyphs.length) | 0];
        }
        setOut(s);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delay]);

  // The full line sits invisibly in the same cell, so the column never shifts as it decodes
  return (
    <p className={`${className} grid whitespace-pre`}>
      <span className="invisible col-start-1 row-start-1">{text}</span>
      <span className="col-start-1 row-start-1">{out}</span>
    </p>
  );
}
