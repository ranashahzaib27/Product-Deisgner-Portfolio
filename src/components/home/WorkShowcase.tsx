"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ProjectTags } from "@/components/ui/ProjectTags";
import Image from "next/image";
import Link from "next/link";
import { ProjectBadge } from "@/components/ui/ProjectBadge";
import { useRef, useState } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { MascotSticker } from "@/components/ui/MascotSticker";
import { projectHref } from "@/lib/links";
import { ease } from "@/lib/motion";
import type { Project } from "@/lib/projects";

/** Scroll per project, as a share of the viewport height. */
const STEP = 80;
/** Share of each step spent uncovering the next cover; the rest holds it still. */
const REVEAL = 0.6;

/**
 * Desktop only. The section holds still while the page scrolls past it: each
 * next cover is uncovered from its foot over the last, and the project list on
 * the left follows. Scrubbed to the scrollbar, so it runs back on the way up.
 */
export function WorkShowcase({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // s runs from 0 to n - 1: the whole part is the project, the rest is how far the next one has come in
  const s = useTransform(scrollYProgress, (v) => v * Math.max(n - 1, 0));
  const [active, setActive] = useState(0);
  const lenis = useLenis();

  useMotionValueEvent(s, "change", (v) => {
    const i = Math.min(n - 1, Math.floor(v) + (v % 1 > REVEAL / 2 ? 1 : 0));
    setActive((a) => (a === i ? a : i));
  });

  const go = (i: number) => {
    const el = ref.current;
    if (!el || n < 2) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    // the point where cover i has just been fully uncovered
    const at = i === 0 ? 0 : (i - 1 + REVEAL) / (n - 1);
    const target = top + range * at + 2;
    if (lenis) lenis.scrollTo(target, { duration: 1 });
    else window.scrollTo({ top: target });
  };

  const p = projects[active] ?? projects[0];
  if (!p) return null;

  return (
    <div ref={ref} className="relative mt-12" style={{ height: `calc(100dvh + ${(n - 1) * STEP}vh)` }}>
      <div className="sticky top-0 flex h-dvh items-center">
        <div className="grid w-full grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-10">
          {/* The story of the project in view */}
          <div className="flex min-h-[520px] flex-col">
            <ol className="flex flex-col gap-1" aria-label="Projects">
              {projects.map((q, i) => {
                const on = i === active;
                return (
                  <li key={q.slug}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={on ? "true" : undefined}
                      className={`title-3 inline-flex min-h-11 items-center gap-3 text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        on ? "text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      <span className="caption-2 w-6 tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                      <span
                        aria-hidden
                        className="size-2 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ backgroundColor: q.color, transform: on ? "scale(1)" : "scale(0)" }}
                      />
                      {q.name}
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="relative mt-auto pt-8" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={p.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease } }}
                  transition={{ duration: 0.35, ease }}
                >
                  <div className="flex items-center gap-3">
                    <ProjectBadge project={p} />
                    <p className="caption-2 text-muted">
                      {[p.sector, p.role, p.years].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <h3 className="heading-6 mt-2">{p.headline}</h3>
                  <ProjectTags project={p} className="mt-4" />
                  {p.highlights.length > 0 && (
                    <dl className="mt-5 grid grid-cols-3 gap-2">
                      {p.highlights.map((m) => (
                        <div key={m.label} className="flex flex-col-reverse rounded-xl bg-surface-1 p-3">
                          <dt className="caption-5 mt-1 text-muted">{m.label}</dt>
                          <dd className="title-1 tabular-nums">
                            {m.prefix}
                            {m.value}
                            {m.suffix}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <Link
                    href={projectHref(p.slug)}
                    className="button-md group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-black"
                  >
                    Read the {p.name} case study
                    <ArrowChip tone="dark" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* The stage: covers stacked, each uncovered from its foot */}
          <div className="relative">
          <AnimatePresence mode="popLayout">
            <MascotSticker key={p.slug} slug={p.slug} size={120} pop="mount" className="-bottom-8 -left-8" />
          </AnimatePresence>
          <Link
            href={projectHref(p.slug)}
            data-cursor="View"
            tabIndex={-1}
            aria-hidden
            className="relative block aspect-[16/10] overflow-hidden rounded-3xl bg-surface-1"
          >
            {projects.map((q, i) => (
              <Cover key={q.slug} project={q} index={i} s={s} />
            ))}
            <span className="caption-2 absolute right-4 bottom-4 rounded-full bg-pure-black/60 px-3 py-1 tabular-nums text-pure-white">
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Cover({ project: q, index: i, s }: { project: Project; index: number; s: MotionValue<number> }) {
  // 0 while waiting, 1 once fully uncovered; the first cover is always in place
  const t = useTransform(s, (v) => (i === 0 ? 1 : Math.min(1, Math.max(0, (v - (i - 1)) / REVEAL))));
  const clip = useTransform(t, (x) => `inset(${(1 - x) * 100}% 0% 0% 0%)`);
  // The picture settles from a little larger as it is uncovered, so it reads as coming forward
  const scale = useTransform(t, [0, 1], [1.08, 1]);
  return (
    <motion.div className="absolute inset-0" style={{ clipPath: clip, zIndex: i }}>
      <motion.div className="size-full" style={{ scale }}>
        <Image
          src={q.cover.src}
          alt=""
          fill
          placeholder="blur"
          sizes="(min-width: 1152px) 700px, 60vw"
          style={{ objectPosition: q.cover.focus }}
          className="object-cover"
        />
      </motion.div>
    </motion.div>
  );
}
