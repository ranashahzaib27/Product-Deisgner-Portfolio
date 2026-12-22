"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { Rolling } from "@/components/ui/Rolling";
import { useReduced } from "@/lib/hooks";
import { resumeHref } from "@/lib/links";
import { education, experience, site } from "@/lib/site";

/**
 * Roles in order, newest first, with education below.
 *
 * As the roles scroll past, the column beside them holds still and keeps
 * count: the year the role started rolls like an odometer, "01 / 06" counts
 * along, and the rail beside the roles fills. The role being read is lit;
 * the others step back. On phones the year and count ride in a small bar
 * that sticks under the navigation.
 */
export function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 60%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  // The role crossing a line 45% down the view is the one being read
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const role = experience[active] ?? experience[0];
  const count = (
    <span className="inline-flex items-baseline gap-1">
      <span className="sr-only">
        Role {active + 1} of {experience.length}
      </span>
      <Rolling value={active + 1} className="title-4 text-fg" />
      <span aria-hidden className="caption-2 text-muted">
        / {String(experience.length).padStart(2, "0")}
      </span>
    </span>
  );

  return (
    <section aria-labelledby="experience-title" id="experience" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* Pinned column */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="experience-title" className="heading-4 sm:heading-3 lg:heading-2">
            Experience
          </h2>

          {/* Wide screens: the year of the role being read, large, and the count */}
          <div className="mt-8 hidden lg:block">
            <p className="font-semibold leading-none tracking-[-0.04em] text-[clamp(72px,8vw,128px)]">
              <span className="sr-only">From {role.from}</span>
              <Rolling value={role.from} digits={4} />
            </p>
            <p className="caption-1 mt-4 text-muted">{role.years}</p>
            <div className="mt-6 flex items-center gap-4">
              {count}
              <span aria-hidden className="h-0.5 w-40 overflow-hidden rounded-full bg-surface-3">
                <motion.span className="block h-full origin-left rounded-full bg-white" style={{ scaleX: fill }} />
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href={resumeHref}
              className="button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
            >
              View full resume
              <ArrowChip />
            </Link>
            {site.cvUrl && (
              <a
                href={site.cvUrl}
                download
                className="button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
              >
                Download resume (PDF)
                <ArrowChip direction="up-right" />
              </a>
            )}
          </div>
        </div>

        {/* Roles */}
        <div className="relative pl-8">
          {/* Phones and tablets: the year and count stick under the navigation */}
          <div className="sticky top-20 z-10 -ml-8 mb-4 flex items-center justify-between rounded-full border border-surface-3 bg-surface-1/90 px-4 py-2 backdrop-blur-md lg:hidden">
            <span className="title-3">
              <span className="sr-only">From {role.from}</span>
              <Rolling value={role.from} digits={4} />
            </span>
            {count}
          </div>

          <span aria-hidden className="absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-surface-3" />
          {/* The rail fills as the roles are read */}
          <motion.span
            aria-hidden
            className="absolute top-0 bottom-0 left-0 w-0.5 origin-top rounded-full bg-white"
            style={{ scaleY: reduced ? 1 : fill }}
          />
          <ol ref={list} className="space-y-3">
            {experience.map((e, i) => {
              const on = i === active;
              return (
                <li
                  key={e.company + e.years}
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  data-i={i}
                  aria-current={on ? "step" : undefined}
                  className="relative"
                >
                  <span
                    aria-hidden
                    className={`absolute top-7 -left-8 size-3 -translate-x-[5px] rounded-full border-2 border-black transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      on ? "scale-150 bg-white" : "bg-surface-3"
                    }`}
                  />
                  <div
                    className={`rounded-3xl border p-6 transition-[opacity,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      on ? "border-white/40 opacity-100" : "border-surface-3 opacity-60"
                    }`}
                  >
                    <p className="caption-2 text-muted">{e.years}</p>
                    <h3 className="heading-6 mt-1">{e.role}</h3>
                    <p className="title-3 mt-1 text-muted">{e.company}</p>
                    <p className="body-6 mt-3 text-muted">{e.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <h3 className="title-2 mt-16">Education</h3>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {education.map((ed) => (
              <li key={ed.title} className="rounded-3xl border border-surface-3 p-6">
                <p className="caption-2 text-muted">{ed.years}</p>
                <p className="title-3 mt-1">{ed.title}</p>
                <p className="body-6 mt-1 text-muted">{ed.place}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
