"use client";

import { ArrowChip } from "@/components/ui/ArrowChip";
import { motion } from "framer-motion";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { HeroFlip } from "./HeroFlip";
import { useReduced } from "@/lib/hooks";
import { useHeroBuilt, useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";
import { hero, site } from "@/lib/site";
import { useVisitor } from "@/lib/visitor";

/** Hero copy: name and role, the headline, what I do now, and the two ways in. */
export function HeroCopy({ as = "h1", animate = true }: { as?: "h1" | "h2"; animate?: boolean }) {
  const reduced = useReduced();
  const introDone = useIntroDone();
  const built = useHeroBuilt();
  const ready = introDone || built;
  const H = as;
  const { company } = useVisitor();

  // Entrance, once on load: the heading rises line by line from masks, then
  // the rest fades up a little. Under reduced motion everything stands, and
  // so it does when the opening intro is there to uncover it.
  const moving = animate && !reduced;
  const line = (i: number) =>
    moving
      ? {
          initial: { y: "110%" },
          animate: ready ? { y: 0 } : { y: "110%" },
          transition: built ? { duration: 0 } : { duration: 0.7, ease, delay: i * 0.08 },
        }
      : {};
  const item = (i: number) =>
    moving
      ? {
          initial: { opacity: 0, y: 12 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
          transition: built ? { duration: 0 } : { duration: 0.52, ease, delay: 0.18 + i * 0.06 },
        }
      : {};

  return (
    <div className="max-w-[680px]">
      {company && (
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease }}
          data-wire="hello"
          className="title-4 mb-5 inline-flex items-center rounded-full bg-white px-4 py-2 text-black"
        >
          Hi, {company} team. Thanks for stopping by.
        </motion.p>
      )}
      <motion.p {...item(0)} data-wire="status" className="title-4 text-fg">
        {site.fullName}
        <span aria-hidden className="text-muted"> · </span>
        <span className="sr-only">, </span>
        <span className="text-muted">{site.role}</span>
      </motion.p>

      <div data-collab="heading" data-wire="heading">
        <H className="heading-3 sm:heading-2 lg:heading-1 text-hero mt-6 max-w-[680px] pb-1">
          {hero.heading.map((part, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-top sm:block">
              <motion.span className="inline-block" {...line(i)}>
                {part}
              </motion.span>{" "}
            </span>
          ))}
        </H>
      </div>

      <motion.div {...item(1)} data-wire="flip">
        <HeroFlip />
      </motion.div>

      <motion.p {...item(1)} data-wire="text" className="body-3 sm:title-2 max-w-[680px] text-muted">
        {hero.sub}
      </motion.p>

      {/* One fact per line on phones, one line with dots from tablets up, so a wrap never strands a dot */}
      <motion.ul {...item(1)} data-wire="facts" aria-label="About me" className="caption-1 mt-4 flex flex-col gap-1 text-muted sm:flex-row sm:flex-wrap sm:gap-x-2">
        {hero.facts.map((f, i) => (
          <li key={f} className="inline-flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="hidden sm:inline">
                ·
              </span>
            )}
            {f}
          </li>
        ))}
      </motion.ul>

      <motion.div {...item(2)} data-collab="cta" data-wire="button" className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
        <MagneticButton href={hero.primary.href}>
          {hero.primary.label}
          <ArrowChip tone="dark" />
        </MagneticButton>
        <MagneticButton href={hero.secondary.href} variant="secondary">
          {hero.secondary.label}
        </MagneticButton>
      </motion.div>
    </div>
  );
}
