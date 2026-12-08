"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useReduced } from "@/lib/hooks";

/**
 * As the hero scrolls away its copy pulls back and fades while the card deck
 * drifts up faster, so the two layers separate for a sense of depth.
 */
export function HeroParallax({ copy, deck }: { copy: ReactNode; deck: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const copyScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const deckY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const deckOpacity = useTransform(scrollYProgress, [0.2, 0.9], [1, 0]);

  return (
    <div
      ref={ref}
      className="mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-6 pt-24 pb-16 xl:grid-cols-[minmax(0,680px)_1fr] xl:gap-12"
    >
      <motion.div style={reduced ? undefined : { y: copyY, scale: copyScale, opacity: copyOpacity, transformOrigin: "left center" }}>
        {copy}
      </motion.div>
      <motion.div style={reduced ? undefined : { y: deckY, opacity: deckOpacity }}>{deck}</motion.div>
    </div>
  );
}
