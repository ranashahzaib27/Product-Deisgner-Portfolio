"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useReduced } from "@/lib/hooks";
import { skillRows } from "@/lib/site";

/**
 * Two rows of skills that slide in opposite directions as the section
 * passes through the screen. Driven by scroll position only, no loop.
 */
export function SkillsMarquee() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const a = useTransform(scrollYProgress, [0, 1], ["4%", "-28%"]);
  const b = useTransform(scrollYProgress, [0, 1], ["-28%", "4%"]);

  return (
    <section ref={ref} aria-label="Skills and tools" className="overflow-hidden py-24">
      <ul className="sr-only">
        {skillRows.flat().map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      {skillRows.map((row, r) => (
        <motion.p
          key={r}
          aria-hidden
          className={`heading-3 sm:heading-1 whitespace-nowrap ${r === 1 ? "mt-4 text-muted" : ""}`}
          style={reduced ? undefined : { x: r === 0 ? a : b }}
        >
          {[...row, ...row].map((s, i) => (
            <span key={i} className="inline-flex items-center">
              {s}
              <span className="mx-6 inline-block size-3 rounded-full bg-surface-3 sm:mx-10" />
            </span>
          ))}
        </motion.p>
      ))}
    </section>
  );
}
