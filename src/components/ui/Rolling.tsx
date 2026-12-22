"use client";

import { motion } from "framer-motion";
import { useReduced } from "@/lib/hooks";

/**
 * A number whose digits roll to the next value, like an odometer. Each digit
 * is a column of 0 to 9 moved up by a spring. Screen readers get the plain
 * number from the caller, so this is hidden from them.
 */
export function Rolling({ value, digits = 2, className = "" }: { value: number; digits?: number; className?: string }) {
  const reduced = useReduced();
  const text = String(value).padStart(digits, "0");
  return (
    <span aria-hidden className={`inline-flex overflow-hidden leading-none tabular-nums ${className}`} style={{ height: "1em" }}>
      {text.split("").map((d, i) => (
        <span key={i} className="relative inline-block w-[0.62em]">
          <motion.span
            className="absolute inset-x-0 top-0 flex flex-col"
            initial={false}
            animate={{ y: `${-Number(d)}em` }}
            // Later digits travel a touch later, so a change reads left to right
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 26, delay: i * 0.04 }}
          >
            {"0123456789".split("").map((n) => (
              <span key={n} className="block h-[1em] text-center">
                {n}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
