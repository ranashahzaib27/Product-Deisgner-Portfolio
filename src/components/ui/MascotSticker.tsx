"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useReduced } from "@/lib/hooks";
import { stickerFor } from "@/lib/stickers";

/**
 * The project's mascot pose, slapped on its cover like a sticker: a white die
 * cut edge, a slight tilt, and a pop when it comes into view. Inside a
 * `.group`, it straightens and lifts on hover. Decorative only.
 */
export function MascotSticker({
  slug,
  className = "",
  size = 96,
  pop = "view",
}: {
  slug: string;
  className?: string;
  size?: number;
  /** view: pop once when scrolled into view. mount: pop whenever it mounts. */
  pop?: "view" | "mount";
}) {
  const reduced = useReduced();
  const s = stickerFor(slug);
  if (!s) return null;

  const rest = { opacity: 1, scale: 1, rotate: s.tilt };
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: 0.55, rotate: s.tilt - 24 };
  const transition = reduced
    ? { duration: 0.2 }
    : { type: "spring" as const, stiffness: 420, damping: 15, mass: 0.7, opacity: { duration: 0.15 } };

  return (
    <motion.span
      aria-hidden
      className={`pointer-events-none absolute z-20 block ${className}`}
      style={{ width: size }}
      initial={from}
      {...(pop === "view"
        ? { whileInView: rest, viewport: { once: true, amount: 0.6 } }
        : { animate: rest, exit: reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7, transition: { duration: 0.15 } } })}
      transition={transition}
    >
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-110 motion-reduce:transition-none">
        <Image
          src={s.src}
          alt=""
          sizes={`${size * 2}px`}
          className="h-auto w-full [filter:drop-shadow(0_10px_14px_rgba(0,0,0,0.45))]"
        />
      </span>
    </motion.span>
  );
}
