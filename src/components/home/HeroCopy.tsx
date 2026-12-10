"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useReduced } from "@/lib/hooks";
import { useIntroDone } from "@/lib/intro";
import { dur, ease } from "@/lib/motion";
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

  const item = (i: number) =>
    animate
      ? {
          initial: { opacity: 0, y: reduced ? 0 : 24 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: reduced ? 0 : 24 },
          transition: { duration: dur.reveal, ease, delay: reduced ? 0 : i * 0.08 },
        }
      : {};

  return (
    <div className="max-w-[680px]">
      <motion.div {...item(0)} className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="caption-1 inline-flex items-center gap-2 rounded-full border border-surface-3 bg-surface-1 px-3 py-1">
        <span aria-hidden className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-white" />
        </span>
        Available for work
      </p>
        <p className="caption-2 text-muted">
          {site.current.role} at <span className="text-fg">{site.current.company}</span>
          <LocalTime />
        </p>
      </motion.div>

      <motion.div {...item(1)} data-collab="heading">
        <H className="heading-3 sm:heading-2 lg:heading-1 text-hero mt-6 max-w-[680px] pb-1">
          {hero.heading[0]}
          <br className="hidden sm:block" /> {hero.heading[1]}
        </H>
      </motion.div>

      <motion.p {...item(2)} className="body-3 sm:title-2 mt-6 max-w-[680px] text-muted">
        {hero.sub}
      </motion.p>

      <motion.div {...item(3)} data-collab="cta" className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
        <MagneticButton onClick={open}>
          {hero.cta}
          <ArrowRight size={18} aria-hidden />
        </MagneticButton>
      </motion.div>

      <motion.ul {...item(4)} aria-label="Selected outcomes" className="mt-10 grid max-w-[680px] grid-cols-3 gap-2">
        {quickView.proof.map((o) => {
          const project = getProject(o.slug);
          return (
            <li key={o.slug}>
              <Link
                href={projectHref(o.slug)}
                className="group block h-full rounded-2xl border border-surface-3 p-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-1 sm:p-4"
              >
                <span className="title-1 sm:heading-5 block tabular-nums">{o.value}</span>
                <span className="caption-5 sm:caption-2 mt-1 block text-muted">{o.short}</span>
                <span className="caption-4 mt-2 inline-flex items-center gap-1 text-muted group-hover:text-fg">
                  {project?.name}
                  <ArrowRight size={12} aria-hidden className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          );
        })}
      </motion.ul>
    </div>
  );
}
