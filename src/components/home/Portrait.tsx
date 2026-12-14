"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import avatar from "@/assets/images/portrait-3d-color.webp";
import { useReduced } from "@/lib/hooks";

/** Shahzaib as the colour 3D character. It drifts inside its frame as the section scrolls past. */
export function Portrait() {
  const frame = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <div ref={frame} className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-pure-black">
      <motion.div className="absolute inset-0" style={reduced ? undefined : { y, scale: 1.14 }}>
        <Image
          src={avatar}
          alt="Shahzaib as a 3D character in glasses and a black padded jacket, waving"
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover"
          placeholder="blur"
        />
      </motion.div>
    </div>
  );
}
