"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { MascotSticker } from "@/components/ui/MascotSticker";
import { ProjectFacts } from "@/components/ui/ProjectFacts";
import { ProjectTags } from "@/components/ui/ProjectTags";
import { ProjectBadge } from "@/components/ui/ProjectBadge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectMedia } from "@/components/work/ProjectMedia";
import { useMediaQuery, useReduced } from "@/lib/hooks";
import { STACK_TOP, useCardStack } from "./useCardStack";
import { WorkShowcase } from "./WorkShowcase";
import { projectHref, workHref } from "@/lib/links";
import { ease, tLayout } from "@/lib/motion";
import { cardOf, getMedia, homeWork, projects, type Project } from "@/lib/projects";

/** Two groups say focus: the product case studies, then the websites and brand work. */
const filters = ["All", "Product", "Other"] as const;
const filterLabels: Record<(typeof filters)[number], string> = {
  All: "All projects",
  Product: "Product design",
  Other: "Websites & branding",
};
const inGroup = (p: Project, f: (typeof filters)[number]) =>
  f === "All" || (f === "Product" ? p.tags.includes("Product") : !p.tags.includes("Product"));

type WorkListProps = {
  /** Projects to show. The home page shows a selection; the Work page shows them all. */
  items?: Project[];
  /** The Work page has its own page title, so the list heading is left out there. */
  page?: boolean;
};

export function WorkList({ items = homeWork, page = false }: WorkListProps) {
  const reduced = useReduced();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  // Only offer filters that have projects behind them
  const options = filters.filter((f) => f === "All" || items.some((p) => inGroup(p, f)));
  const visible = items.filter((p) => inGroup(p, filter));
  // The pinned showcase needs room and motion; phones and reduced motion get the card list
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const showcase = wide && !reduced && visible.length > 1;
  const { list, stack, uncover } = useCardStack(!showcase && !reduced && visible.length > 1, visible.map((p) => p.slug).join());

  return (
    <section
      aria-label={page ? "All projects" : undefined}
      aria-labelledby={page ? undefined : "work-title"}
      id={page ? undefined : "work"}
      className={`mx-auto max-w-6xl px-6 ${page ? "pb-24" : "py-24"}`}
    >
      {page ? (
        <div className="flex">
          <div
            role="group"
            aria-label="Filter projects"
            className="flex flex-wrap gap-1 rounded-full border border-surface-3 bg-surface-1 p-1"
          >
            <LayoutGroup id="filters">
              {options.map((f) => {
                const on = f === filter;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilter(f)}
                    className={`title-4 relative inline-flex min-h-11 items-center rounded-full px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      on ? "text-black" : "text-muted hover:text-fg"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="filter-pill"
                        className="absolute inset-0 rounded-full bg-white"
                        transition={reduced ? { duration: 0 } : tLayout}
                      />
                    )}
                    <span className="relative">{filterLabels[f]}</span>
                  </button>
                );
              })}
            </LayoutGroup>
          </div>
        </div>
      ) : (
        <SectionHeading id="work-title" title="Selected work" />
      )}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      {showcase ? (
        <WorkShowcase key={filter} projects={visible} />
      ) : (
      <motion.ul ref={list} layout={!reduced && !stack} transition={tLayout} className="mt-12 flex flex-col gap-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((p, i) => (
            <motion.li
              key={p.slug}
              layout={!reduced && !stack}
              className={stack ? "sticky" : undefined}
              style={stack ? { top: STACK_TOP } : undefined}
              onFocus={(e) => stack && e.target.matches(":focus-visible") && uncover(i)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: reduced ? 1 : 0.98, transition: { duration: 0.25, ease } }}
              transition={{ duration: 0.7, ease }}
            >
              <div data-card className="origin-top">
                <WorkCard project={p} priority={i === 0} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      )}

      {!page && <MoreWork />}
    </section>
  );
}

function WorkCard({ project: p, priority }: { project: Project; priority: boolean }) {
  const card = cardOf(p);
  return (
    <article className="group m-lift relative grid gap-6 rounded-3xl border border-surface-3 bg-surface-1 p-3 hover:bg-surface-2 has-[a:focus-visible]:bg-surface-2 min-h-[var(--card-h,0px)] md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-8">
      {/* Media: above the card's link, so its pause button works; a click on the pictures still opens the case study */}
      <div className="relative z-10 self-start">
      <div data-cursor="View" className="relative aspect-[16/10] overflow-hidden rounded-xl">
        <ProjectMedia
          slides={getMedia(p)}
          href={projectHref(p.slug)}
          color={p.color}
          priority={priority}
          sizes="(min-width: 1152px) 640px, (min-width: 768px) 58vw, 100vw"
        />
      </div>
      <MascotSticker slug={p.slug} size={72} className="-bottom-4 left-3" />
      </div>

      {/* Story */}
      <div className="flex flex-col px-3 pb-3 md:py-3 md:pr-6 md:pl-0">
        <div className="flex flex-wrap items-center gap-2">
          <ProjectBadge project={p} />
          <span className="flex flex-col">
            <span className="title-4">{p.name}</span>
            <span className="caption-2 text-muted">{card.label}</span>
          </span>
        </div>

        <h3 className="heading-6 sm:heading-5 mt-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:translate-x-1">
          {/* The whole card is this link's target area */}
          <Link href={projectHref(p.slug)} className="after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:[outline:2px_solid_var(--ink)] focus-visible:after:[outline-offset:3px]">
            {card.title}
          </Link>
        </h3>
        <p className="body-6 mt-3 text-muted">{card.body}</p>

        <ProjectFacts project={p} className="mt-6" />

        <ProjectTags project={p} className="mt-6" />

        <span className="button-sm mt-auto inline-flex items-center gap-2 pt-6">
          {card.cta}
          <ArrowChip />
        </span>
      </div>
    </article>
  );
}

const numberWords = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** The close of the home list: one calm panel naming the projects that live on the Work page. */
function MoreWork() {
  const rest = projects.filter((p) => !homeWork.includes(p));
  if (rest.length === 0) return null;
  const count = numberWords[projects.length] ?? String(projects.length);
  return (
    <Link
      href={workHref}
      className="group m-lift mt-16 flex flex-col gap-6 rounded-3xl border border-surface-3 bg-surface-1 p-6 hover:bg-surface-2 sm:flex-row sm:items-center sm:justify-between sm:p-8"
    >
      <ul aria-label="Also on the Work page" className="flex flex-wrap gap-x-5 gap-y-3">
        {rest.map((p) => (
          <li key={p.slug} className="flex items-center gap-2">
            <ProjectBadge project={p} size={28} />
            <span className="body-6 text-muted">{p.name}</span>
          </li>
        ))}
      </ul>
      <span className="button-md inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 text-black sm:self-auto">
        View all {count} projects
        <ArrowChip tone="dark" />
      </span>
    </Link>
  );
}
