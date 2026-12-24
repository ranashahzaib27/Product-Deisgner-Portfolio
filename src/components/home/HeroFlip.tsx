"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useReduced } from "@/lib/hooks";
import { useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";

/** What I’ve designed, one at a time: product work and visual work take turns. */
const owns = [
  "meeting apps",
  "visual communication",
  "video dubbing tools",
  "presentations",
  "call review software",
  "marketing graphics",
  "case management software",
  "menus and stationery",
  "design systems",
  "campaign visuals",
  "brand identities",
];

const phrase = "text-[clamp(1.25rem,6.6vw,1.5rem)] leading-tight font-semibold tracking-[-0.02em] lg:text-3xl lg:leading-tight";

/**
 * The line under the hero heading: "I’ve designed" and a phrase that changes.
 * The next phrase slides up through the line as the last one leaves. The thin
 * marks below show which phrase is up, and the current one fills until the
 * next. Hovering or focusing holds it; choosing a phrase stops the turning
 * for good. Reduced motion: it stands still, and taps swap the words at once.
 */
export function HeroFlip() {
  const reduced = useReduced();
  const ready = useIntroDone();
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [chosen, setChosen] = useState(false);
  const turning = ready && !reduced && !chosen;

  const next = () => setI((x) => (x + 1) % owns.length);
  const choose = (k: number) => {
    setChosen(true);
    setI(k);
  };

  return (
    <div
      className="mt-5"
      // Touch has no hover to leave, so only a mouse holds it
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="flex flex-col items-start sm:flex-row sm:items-baseline sm:gap-x-2.5">
        <span className="body-3 sm:title-2 text-muted">I’ve designed</span>
        <button
          type="button"
          onClick={() => choose((i + 1) % owns.length)}
          aria-label={`${owns[i]}. Show the next one`}
          className={`${phrase} inline-flex min-h-11 cursor-pointer items-center rounded-lg text-left text-fg`}
        >
          <span aria-hidden className="grid overflow-hidden py-[0.12em] whitespace-nowrap">
            {/* Every phrase in the same cell, hidden, so the line keeps the width of the longest */}
            {owns.map((o) => (
              <span key={o} className="invisible col-start-1 row-start-1">
                {o}
              </span>
            ))}
            <AnimatePresence initial={false}>
              <motion.span
                key={owns[i]}
                className="col-start-1 row-start-1"
                initial={reduced ? false : { y: "125%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: "-125%", opacity: 0 }}
                transition={{ duration: 0.5, ease }}
              >
                {owns[i]}
              </motion.span>
            </AnimatePresence>
          </span>
        </button>
      </div>

      {/* The marks sit at the top of their tap areas, close under the line */}
      <div role="group" aria-label="What I’ve designed" className="flex">
        {owns.map((o, k) => {
          const on = k === i;
          return (
            <button
              key={o}
              type="button"
              onClick={() => choose(k)}
              aria-label={`Show ${o}`}
              aria-current={on || undefined}
              className="group flex h-11 max-w-11 min-w-0 flex-1 cursor-pointer items-start rounded-lg pt-1.5 pr-1.5"
            >
              <span className="h-0.5 w-full overflow-hidden rounded-full bg-fg/25 transition-colors duration-300 group-hover:bg-fg/50">
                {on && (
                  <span
                    className="block h-full origin-left rounded-full bg-fg"
                    style={turning ? { animation: "mark-fill 3.2s linear both", animationPlayState: held ? "paused" : "running" } : undefined}
                    onAnimationEnd={next}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
