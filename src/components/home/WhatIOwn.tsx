"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useMediaQuery, useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { StepArt, type StepArtKind } from "./StepArt";

const owns: { art: StepArtKind; title: string; body: string }[] = [
  {
    art: "ux",
    title: "Product design",
    body: "Flows, screens and prototypes for AI and SaaS products, on mobile and the web.",
  },
  {
    art: "ai",
    title: "AI interaction design",
    body: "Making AI output easy to check: who is being translated, what a dub will cost, and which moment a score came from.",
  },
  {
    art: "system",
    title: "Design systems",
    body: "Shared components with every state, in light and dark themes, documented so engineers don’t have to guess.",
  },
  {
    art: "web",
    title: "Product websites",
    body: "Websites that explain a complex product in plain words and show the proof before the promise.",
  },
  {
    art: "visual",
    title: "Visual communication",
    body: "Brand identities, presentations and campaign visuals from my years in graphic design. It’s why my screens lead the eye to what matters first.",
  },
];

/**
 * What I own, as an index of large numbered rows rather than cards.
 *
 * - Scroll: each row's rule draws in from the left and its title rises as it
 *   comes into view, one after another.
 * - Wide screens with a mouse: hovering a row floods it from the left in the
 *   ink colour (white in the dark theme, black in the light one), the title
 *   slides right, the line drawing plays and the description opens. Keyboard
 *   focus does the same.
 * - Phones, tablets and reduced motion: every row is open, nothing waits on
 *   hover.
 */
export function WhatIOwn() {
  const reduced = useReduced();
  const hover = useMediaQuery("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
  const [open, setOpen] = useState<number | null>(null);
  const folding = hover && !reduced;

  return (
    <section aria-labelledby="bring-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="bring-title"
        title="What I own"
        intro="The parts of a product I’m responsible for, from the first flow to the files engineers build from."
      />
      <ol className="mt-12 border-b border-surface-3" onPointerLeave={() => setOpen(null)}>
        {owns.map((o, i) => {
          const on = !folding || open === i;
          const lit = folding && open === i;
          return (
            <li key={o.title} className="relative">
              {/* The rule above the row draws in from the left as it scrolls into view */}
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px origin-left bg-surface-3"
                initial={reduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.9, ease, delay: i * 0.06 }}
              />
              <div
                tabIndex={folding ? 0 : undefined}
                onPointerEnter={() => folding && setOpen(i)}
                onFocus={() => folding && setOpen(i)}
                onBlur={() => folding && setOpen(null)}
                className="relative isolate overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              >
                {/* The flood: the ink colour sweeps in from the left */}
                <motion.span
                  aria-hidden
                  className="absolute inset-0 -z-10 origin-left bg-white"
                  initial={false}
                  animate={{ scaleX: lit ? 1 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.55, ease }}
                />
                <motion.div
                  className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-2 py-6 transition-colors duration-500 sm:gap-x-8 lg:grid-cols-[4rem_minmax(0,1fr)_7rem] lg:items-center lg:px-4 ${
                    lit ? "text-black" : "text-fg"
                  }`}
                  initial={reduced ? false : { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.7, ease, delay: 0.1 + i * 0.06 }}
                >
                  <span className={`caption-1 tabular-nums lg:pt-0 ${lit ? "text-black/60" : "text-muted"} pt-2`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <motion.h3
                      className="heading-5 sm:heading-4 lg:heading-3"
                      animate={{ x: lit ? 12 : 0 }}
                      transition={{ duration: reduced ? 0 : 0.45, ease }}
                    >
                      {o.title}
                    </motion.h3>
                    {/* The description opens under the title */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <p className={`body-6 overflow-hidden pt-2 max-w-[560px] ${lit ? "text-black/70" : "text-muted"} lg:pl-3`}>
                        {o.body}
                      </p>
                    </div>
                  </div>
                  {/* The line drawing: plays as it scrolls in, and again on hover */}
                  <div className="col-start-2 lg:col-start-3 lg:row-start-1 lg:justify-self-end">
                    <StepArt kind={o.art} />
                  </div>
                </motion.div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
