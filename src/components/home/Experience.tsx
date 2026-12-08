"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { education, experience, site } from "@/lib/site";

/**
 * Pinned timeline. The left column holds still while the roles scroll past;
 * a line draws down with the scroll and each role lights up as it reaches
 * the middle of the screen, while the year on the left rolls to match.
 */
export function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const reduced = useReduced();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 55%", "end 45%"] });
  const line = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });

  useEffect(() => {
    const items = Array.from(list.current?.querySelectorAll<HTMLElement>("[data-role]") ?? []);
    const update = () => {
      const mid = window.innerHeight * 0.5;
      let current = 0;
      items.forEach((el, i) => {
        if (el.getBoundingClientRect().top < mid) current = i;
      });
      setActive(current);
    };
    const io = new IntersectionObserver(update, { rootMargin: "-50% 0px -49% 0px", threshold: [0, 1] });
    items.forEach((el) => io.observe(el));
    update();
    return () => io.disconnect();
  }, []);

  const current = experience[active];

  return (
    <section aria-labelledby="experience-title" id="experience" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* Pinned column */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="experience-title" className="heading-4 sm:heading-3 lg:heading-2">
            Experience
          </h2>
          <p className="body-3 mt-4 max-w-md text-muted">
            8+ years from UI design to leading product design for AI products, with brand and graphic design in
            between.
          </p>

          <div aria-hidden className="mt-12 hidden overflow-hidden lg:block">
            <p className="caption-1 text-muted">Started in</p>
            <div className="relative mt-2 h-16 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={current.years}
                  className="heading-2 absolute inset-x-0 top-0 tabular-nums"
                  initial={{ y: reduced ? 0 : 64, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: reduced ? 0 : -64, opacity: 0 }}
                  transition={{ duration: 0.5, ease }}
                >
                  {current.from}
                </motion.p>
              </AnimatePresence>
            </div>
            <p className="title-2 mt-2">{current.company}</p>
          </div>

          {site.cvUrl && (
            <a
              href={site.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="button-md mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 active:scale-[0.98]"
            >
              View full resume
              <ArrowUpRight size={16} aria-hidden />
              <span className="sr-only">(PDF, opens in a new tab)</span>
            </a>
          )}
        </div>

        {/* Scrolling roles */}
        <div className="relative pl-8">
          <span aria-hidden className="absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-surface-3" />
          <motion.span
            aria-hidden
            className="absolute top-0 bottom-0 left-0 w-0.5 origin-top rounded-full bg-white"
            style={{ scaleY: reduced ? 1 : line }}
          />
          <ol ref={list} className="space-y-6">
            {experience.map((e, i) => {
              const on = i === active;
              return (
                <li key={e.company + e.years} data-role className="relative">
                  <span
                    aria-hidden
                    className="absolute top-2 -left-8 size-3 rounded-full border-2 border-black transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ backgroundColor: on || i < active ? "#FFFFFF" : "#313131", transform: `translateX(-5px) scale(${on ? 1.4 : 1})` }}
                  />
                  <motion.div
                    className="rounded-3xl border border-surface-3 p-6"
                    animate={{ opacity: reduced || on ? 1 : 0.4, x: reduced ? 0 : on ? 0 : 8 }}
                    transition={{ duration: 0.5, ease }}
                  >
                    <p className="caption-2 text-muted">{e.years}</p>
                    <h3 className="heading-6 mt-1">{e.role}</h3>
                    <p className="title-3 mt-1 text-muted">{e.company}</p>
                    <p className="body-6 mt-3 text-muted">{e.body}</p>
                  </motion.div>
                </li>
              );
            })}
          </ol>

          <h3 className="title-2 mt-16">Education</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {education.map((ed) => (
              <li key={ed.title} className="rounded-3xl bg-surface-1 p-6">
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
