"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";

/**
 * Section title that rises out of a mask as it scrolls into view, with the
 * intro and any controls following a beat later.
 */
export function SectionHeading({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  const reduced = useReduced();
  const view = { once: true, amount: 0.6 } as const;
  const fade = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: view,
          transition: { duration: 0.8, ease, delay },
        };

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-[680px]">
        {/* the trigger sits on the heading: the line itself starts clipped, so it never counts as on screen */}
        <motion.h2
          id={id}
          className="heading-4 sm:heading-3 lg:heading-2 overflow-hidden pb-[0.08em]"
          initial={reduced ? false : "hidden"}
          whileInView="shown"
          viewport={view}
        >
          <motion.span
            className="block"
            variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
            transition={{ duration: 0.9, ease }}
          >
            {title}
          </motion.span>
        </motion.h2>
        {intro && (
          <motion.p className="body-3 mt-4 text-muted" {...fade(0.12)}>
            {intro}
          </motion.p>
        )}
      </div>
      {children && <motion.div {...fade(0.2)}>{children}</motion.div>}
    </div>
  );
}
