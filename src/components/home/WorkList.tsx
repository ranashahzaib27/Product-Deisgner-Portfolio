"use client";

import { AnimatePresence, LayoutGroup, motion, useInView } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { Counter } from "@/components/ui/Counter";
import { MascotSticker } from "@/components/ui/MascotSticker";
import { ProjectTags } from "@/components/ui/ProjectTags";
import { ProjectBadge } from "@/components/ui/ProjectBadge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StickerLabels, type Sticker } from "@/components/ui/StickerLabels";
import { ProjectMedia } from "@/components/work/ProjectMedia";
import { useMediaQuery, useReduced } from "@/lib/hooks";
import { WorkShowcase } from "./WorkShowcase";
import { projectHref, workHref } from "@/lib/links";
import { ease, tLayout } from "@/lib/motion";
import { featured, getMedia, projects, type Project, type Tag } from "@/lib/projects";

const filters: ("All" | Tag)[] = ["All", "Product", "Web", "Branding"];

type WorkListProps = {
  /** Projects to show. The home page shows the featured few; the Work page shows them all. */
  items?: Project[];
  /** The Work page has its own page title, so the list heading is left out there. */
  page?: boolean;
};

export function WorkList({ items = featured, page = false }: WorkListProps) {
  const reduced = useReduced();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  // Only offer filters that have projects behind them
  const options = filters.filter((f) => f === "All" || items.some((p) => p.tags.includes(f)));
  const visible = items.filter((p) => filter === "All" || p.tags.includes(filter));
  // The pinned showcase needs room and motion; phones and reduced motion get the card list
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const showcase = wide && !reduced && visible.length > 1;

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
                    <span className="relative">{f}</span>
                  </button>
                );
              })}
            </LayoutGroup>
          </div>
        </div>
      ) : (
        <SectionHeading
          id="work-title"
          title="Selected work"
          intro="Five products I designed, and what changed because of them."
        >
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
                    <span className="relative">{f}</span>
                  </button>
                );
              })}
            </LayoutGroup>
          </div>
        </SectionHeading>
      )}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      {showcase ? (
        <WorkShowcase key={filter} projects={visible} />
      ) : (
      <motion.ul layout={!reduced} transition={tLayout} className="mt-12 flex flex-col gap-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((p, i) => (
            <motion.li
              key={p.slug}
              layout={!reduced}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: reduced ? 1 : 0.98, transition: { duration: 0.25, ease } }}
              transition={{ duration: 0.7, ease }}
            >
              <WorkCard project={p} priority={i === 0} />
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
  return (
    <Link
      href={projectHref(p.slug)}
      className="group grid gap-6 rounded-3xl border border-surface-3 bg-surface-1 p-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-2 focus-visible:bg-surface-2 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-8"
    >
      {/* Media */}
      <div className="relative">
      <div data-cursor="View" className="relative aspect-[16/10] overflow-hidden rounded-xl">
        <ProjectMedia
          shots={getMedia(p)}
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
            <span className="caption-2 text-muted">
              {[p.sector, p.role, p.years].filter(Boolean).join(" · ")}
            </span>
          </span>
        </div>

        <h3 className="heading-6 sm:heading-5 mt-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:translate-x-1">
          {p.headline}
        </h3>
        <p className="body-6 mt-3 text-muted">{p.summary}</p>

        {p.highlights.length > 0 && (
          <dl className="mt-6 grid grid-cols-3 gap-2">
            {p.highlights.map((m) => (
              <div key={m.label} className="flex flex-col-reverse rounded-xl bg-black/40 p-3">
                <dt className="caption-5 mt-1 text-muted">{m.label}</dt>
                <dd className="title-1 tabular-nums">
                  <Counter value={m.value} prefix={m.prefix} suffix={m.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        )}

        <ProjectTags project={p} className="mt-6" />

        <span className="button-sm mt-auto inline-flex items-center gap-2 pt-6">
          Read case study
          <ArrowChip />
        </span>
      </div>
    </Link>
  );
}

const numberWords = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/**
 * The close of the home list: a big line pointing to the Work page, with labels that drop on
 * once it is in view. The labels are worked out from the projects not shown on home.
 */
function MoreWork() {
  const rest = projects.filter((p) => !featured.includes(p));
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -25% 0px" });
  if (rest.length === 0) return null;
  const count = numberWords[rest.length] ?? String(rest.length);
  const kinds = (["Web", "Branding", "Product"] as Tag[]).filter((t) => rest.some((p) => p.tags.includes(t)));
  const kindLabel: Record<Tag, string> = { Web: "Websites", Branding: "Brands", Product: "Products" };
  const stickers: Sticker[] = [
    { text: `${count[0].toUpperCase()}${count.slice(1)} more case studies`, x: 4, y: -18, rotate: -5 },
    ...kinds.slice(0, 2).map((t, i) => ({
      text: `${kindLabel[t]} too`,
      x: i === 0 ? 74 : 14,
      y: i === 0 ? -14 : 98,
      rotate: i === 0 ? 6 : -3,
    })),
  ];
  return (
    <div className="mt-24 flex flex-col items-center text-center">
      <div ref={ref} className="relative flex max-w-[760px] flex-col items-center px-2 py-4">
        <p className="heading-4 sm:heading-2 text-balance">
          Those are the highlights. The other {count} live on the Work page.
        </p>
        <StickerLabels items={stickers} show={inView} />
      </div>
      <Link
        href={workHref}
        className="button-md group mt-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-black"
      >
        See all projects
        <ArrowChip tone="dark" />
      </Link>
    </div>
  );
}
