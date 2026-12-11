"use client";

import { motion } from "framer-motion";
import type { HTMLAttributes } from "react";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";

type Props = HTMLAttributes<HTMLElement> & { delay?: number; as?: "div" | "section" | "li" | "article" };

const tags = { div: motion.div, section: motion.section, li: motion.li, article: motion.article };

/**
 * Rises 48px and fades in once, when a tenth of it is on screen. Under
 * reduced motion it simply stands in place.
 */
export function Reveal({ delay = 0, as = "div", children, ...rest }: Props) {
  const reduced = useReduced();
  const Comp = tags[as];
  if (reduced) {
    const Plain = as;
    return <Plain {...rest}>{children}</Plain>;
  }
  return (
    <Comp
      {...(rest as object)}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.9, ease, delay: Math.min(delay, 0.4) }}
    >
      {children}
    </Comp>
  );
}
