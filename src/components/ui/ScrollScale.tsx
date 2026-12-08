"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useReduced } from "@/lib/hooks";

/** Grows its content from 92% to full size as it scrolls into view. */
export function ScrollScale({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0.5, 1]);
  return (
    <motion.div ref={ref} className={className} style={reduced ? undefined : { scale, opacity }}>
      {children}
    </motion.div>
  );
}

/** A slow push in on an image while its container scrolls past the top. */
export function ScrollZoom({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div className="size-full" style={reduced ? undefined : { scale }}>
        {children}
      </motion.div>
    </div>
  );
}
