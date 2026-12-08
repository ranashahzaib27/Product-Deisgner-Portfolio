"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { useReduced } from "@/lib/hooks";
import { dur, ease, rise } from "@/lib/motion";

type Props = HTMLMotionProps<"div"> & { delay?: number; as?: "div" | "section" | "li" | "article" };

/** Rises 32px and fades in once when it enters the viewport. */
export function Reveal({ delay = 0, as = "div", children, ...rest }: Props) {
  const reduced = useReduced();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y: reduced ? 0 : rise.reveal }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: reduced ? 0.3 : dur.reveal, ease, delay: reduced ? 0 : delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}
