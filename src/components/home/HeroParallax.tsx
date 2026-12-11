"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useReduced } from "@/lib/hooks";

/**
 * As the hero scrolls away the card deck drifts up faster than the page, while the copy
 * drifts up more slowly and fades, so the two separate into layers.
 */
export function HeroParallax({ copy, deck }: { copy: ReactNode; deck: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const deckY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const deckOpacity = useTransform(scrollYProgress, [0.2, 0.9], [1, 0]);
  // The copy drifts up more slowly and fades, so the hero peels away in two layers
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const copyOpacity = useTransform(scrollYProgress, [0.1, 0.75], [1, 0]);

  return (
    <div
      ref={ref}
      className="mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-6 pt-24 pb-16 xl:grid-cols-[minmax(0,680px)_1fr] xl:gap-12"
    >
      <motion.div style={reduced ? undefined : { y: copyY, opacity: copyOpacity }}>{copy}</motion.div>
      <motion.div data-collab="deck" style={reduced ? undefined : { y: deckY, opacity: deckOpacity }}>{deck}</motion.div>
    </div>
  );
}
