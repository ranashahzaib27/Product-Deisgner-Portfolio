"use client";

import { ArrowChip } from "@/components/ui/ArrowChip";
import { motion } from "framer-motion";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useReduced } from "@/lib/hooks";
import { useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";
import Link from "next/link";
import { projectHref } from "@/lib/links";
import { getProject } from "@/lib/projects";
import { hero, quickView, site } from "@/lib/site";
import { LocalTime } from "@/components/ui/LocalTime";

/** Hero copy, reused as the final call to action. */
export function HeroCopy({ as = "h1", animate = true }: { as?: "h1" | "h2"; animate?: boolean }) {
  const open = useOpenContact();
  const reduced = useReduced();
  const ready = useIntroDone();
  const H = as;

  // Entrance, once on load: the heading rises line by line from masks, then
  // the rest fades up a little. Under reduced motion everything stands.
  const moving = animate && !reduced;
  const line = (i: number) =>
    moving
      ? {
          initial: { y: "110%" },
          animate: ready ? { y: 0 } : { y: "110%" },
          transition: { duration: 0.7, ease, delay: i * 0.08 },
        }
      : {};
  const item = (i: number) =>
    moving
      ? {
          initial: { opacity: 0, y: 12 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
          transition: { duration: 0.52, ease, delay: 0.18 + i * 0.06 },
        }
      : {};

  return (
    <div className="max-w-[680px]">
      <motion.div {...item(0)} data-wire="status" className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="caption-1 inline-flex items-center gap-2 rounded-full border border-surface-3 bg-surface-1 px-3 py-1">
        <span aria-hidden className="inline-flex size-2 rounded-full bg-white" />
        Available for work
      </p>
        <p className="caption-2 text-muted">
          {site.current.role} at <span className="text-fg">{site.current.company}</span>
          <LocalTime />
        </p>
      </motion.div>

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

      <motion.p {...item(1)} data-wire="text" className="body-3 sm:title-2 mt-6 max-w-[680px] text-muted">
        {hero.sub}
      </motion.p>

      <motion.div {...item(2)} data-collab="cta" data-wire="button" className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
        <MagneticButton onClick={open}>
          {hero.cta}
          <ArrowChip tone="dark" />
        </MagneticButton>
      </motion.div>

      <motion.ul {...item(3)} aria-label="Selected outcomes" className="mt-10 grid max-w-[680px] grid-cols-3 gap-2">
        {quickView.proof.map((o) => {
          const project = getProject(o.slug);
          return (
            <li key={o.slug} data-wire="card">
              <Link
                href={projectHref(o.slug)}
                className="group m-lift block h-full rounded-2xl border border-surface-3 p-3 hover:bg-surface-1 sm:p-4"
              >
                <span className="title-1 sm:heading-5 block tabular-nums">{o.value}</span>
                <span className="caption-5 sm:caption-2 mt-1 block text-muted">{o.short}</span>
                <span className="caption-4 mt-2 inline-flex flex-wrap items-center gap-1.5 text-muted group-hover:text-fg">
                  {project?.name}
                  <ArrowChip className="scale-90" />
                </span>
              </Link>
            </li>
          );
        })}
      </motion.ul>
    </div>
  );
}
