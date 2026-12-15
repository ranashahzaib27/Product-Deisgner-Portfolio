"use client";

import { motion } from "framer-motion";
import { useReduced } from "@/lib/hooks";

export type Sticker = {
  text: string;
  /** Position over the parent from the sm breakpoint, in percent of its width and height. Phones get a row below. */
  x: number;
  y: number;
  /** Tilt in degrees; small, so the labels read as stuck on by hand. */
  rotate: number;
};

/**
 * Small pill labels that drop onto a block of text once it has been read, like stickers.
 * Each one falls a few pixels, overshoots its tilt and settles. Transform and opacity only,
 * 90ms apart. Decorative, so hidden from screen readers; reduced motion shows them in place.
 */
export function StickerLabels({ items, show }: { items: Sticker[]; show: boolean }) {
  const reduced = useReduced();
  return (
    <div aria-hidden className="pointer-events-none mt-5 flex flex-wrap gap-2 sm:absolute sm:inset-0 sm:mt-0 sm:block">
      {items.map((s, i) => (
        <motion.span
          key={s.text}
          className="caption-1 whitespace-nowrap sm:absolute sm:top-[var(--y)] sm:left-[var(--x)] rounded-full bg-white px-3 py-1.5 text-black shadow-[0_10px_24px_-12px_rgba(0,0,0,0.7)]"
          style={{ "--x": `${s.x}%`, "--y": `${s.y}%` } as React.CSSProperties}
          initial={false}
          animate={
            reduced || show
              ? { opacity: 1, y: 0, scale: 1, rotate: s.rotate }
              : { opacity: 0, y: -14, scale: 0.85, rotate: s.rotate * 2.5 }
          }
          transition={
            reduced
              ? { duration: 0 }
              : show
                ? { type: "spring", stiffness: 420, damping: 22, delay: i * 0.09 }
                : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
          }
        >
          {s.text}
        </motion.span>
      ))}
    </div>
  );
}
