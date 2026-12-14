"use client";

import Image, { type StaticImageData } from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useReduced } from "@/lib/hooks";

type Theme = { src: StaticImageData; alt: string };

/**
 * The same screen in both themes. As the frame scrolls through the view a
 * line sweeps across it, turning light into dark. Transform only: the dark
 * layer slides in inside a clipping box while its picture slides the other
 * way, so the picture itself stays put. Under reduced motion it rests half
 * and half.
 */
export function ThemeSweep({ light, dark, caption }: { light: Theme; dark: Theme; caption: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.45"] });
  const p = useTransform(scrollYProgress, [0, 1], [0, 1], { clamp: true });
  const box = useTransform(p, (v) => `${(v - 1) * 100}%`);
  const pic = useTransform(p, (v) => `${(1 - v) * 100}%`);
  const line = useTransform(p, (v) => `${v * 100}%`);
  const lineOpacity = useTransform(p, [0, 0.04, 0.96, 1], [0, 1, 1, 0]);

  const half = { box: "-50%", pic: "50%", line: "50%" };

  return (
    <figure>
      <div ref={ref} className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-surface-1">
        <Image src={light.src} alt={light.alt} fill placeholder="blur" sizes="(min-width: 1152px) 880px, 100vw" className="object-cover" />
        <motion.div className="absolute inset-0 overflow-hidden" style={{ x: reduced ? half.box : box }}>
          <motion.div className="absolute inset-0" style={{ x: reduced ? half.pic : pic }}>
            <Image src={dark.src} alt={dark.alt} fill placeholder="blur" sizes="(min-width: 1152px) 880px, 100vw" className="object-cover" />
          </motion.div>
        </motion.div>
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ x: reduced ? half.line : line, opacity: reduced ? 1 : lineOpacity }}
        >
          <div className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-pure-white" />
        </motion.div>
        <span aria-hidden className="caption-2 absolute bottom-4 left-4 rounded-full bg-pure-black px-3 py-1 text-pure-white">
          Dark
        </span>
        <span aria-hidden className="caption-2 absolute right-4 bottom-4 rounded-full bg-pure-white px-3 py-1 text-pure-black">
          Light
        </span>
      </div>
      <figcaption className="caption-2 mt-3 text-muted">{caption}</figcaption>
    </figure>
  );
}
