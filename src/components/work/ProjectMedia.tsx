"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import type { Shot } from "@/lib/projects";

const HOLD = 3600; // ms each screen stays on

/**
 * Product in motion: cycles through real screens from the project with a slow
 * push in, only while visible. Reduced motion shows the cover, still.
 */
export function ProjectMedia({
  shots,
  color,
  sizes,
  priority = false,
}: {
  shots: Shot[];
  color: string;
  sizes: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -20% 0px" });
  const reduced = useReduced();
  const [i, setI] = useState(0);
  const playing = inView && !reduced && shots.length > 1;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % shots.length), HOLD);
    return () => clearInterval(t);
  }, [playing, shots.length]);

  const shot = shots[reduced ? 0 : i];

  return (
    <div ref={ref} className="relative size-full overflow-hidden" style={{ backgroundColor: color }}>
      <AnimatePresence initial={false}>
        <motion.div
          key={i}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: playing ? 1.06 : 1.02 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 0.8, ease },
            scale: { duration: (HOLD + 800) / 1000, ease },
          }}
        >
          <Image src={shot.src} alt={i === 0 ? shot.alt : ""} fill sizes={sizes} priority={priority && i === 0} className="object-cover" />
        </motion.div>
      </AnimatePresence>

      {shots.length > 1 && !reduced && (
        <div aria-hidden className="absolute bottom-3 left-3 flex gap-1 rounded-full bg-pure-black/50 px-2 py-2 backdrop-blur-md">
          {shots.map((_, n) => (
            <span
              key={n}
              className="h-1 w-4 rounded-full bg-pure-white transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ opacity: n === i ? 1 : 0.35 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
