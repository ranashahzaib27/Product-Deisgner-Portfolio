"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useReduced } from "@/lib/hooks";

/**
 * The closing moment: the name set across the full width of the footer. It
 * rises into place as the footer comes up, finished by the time the page ends.
 * Decorative, the name is already written above it.
 */
export function FooterName({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["45%", "0%"]);
  return (
    <div ref={ref} aria-hidden className="overflow-hidden px-4 select-none">
      <motion.p
        style={reduced ? undefined : { y }}
        className="text-center uppercase font-semibold leading-[0.8] tracking-[-0.01em] whitespace-nowrap text-surface-3 text-[16.8vw] pb-[2vw]"
      >
        {name}
      </motion.p>
    </div>
  );
}
