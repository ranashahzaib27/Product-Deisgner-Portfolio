"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState, type MouseEvent } from "react";
import { scrollToId, useLenis } from "@/components/layout/SmoothScroll";
import { useReduced } from "@/lib/hooks";
import { tLayout } from "@/lib/motion";

type Item = { id: string; label: string };

/** Sticky side nav that highlights the section currently being read. */
export function ProgressNav({ sections, color }: { sections: Item[]; color: string }) {
  const [active, setActive] = useState(sections[0]?.id);
  const lenis = useLenis();
  const reduced = useReduced();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));
    // Active = the last section whose top has passed 40% of the viewport
    const update = () => {
      const line = window.innerHeight * 0.4;
      let current = sections[0]?.id;
      els.forEach((el) => {
        if (el.getBoundingClientRect().top < line) current = el.id;
      });
      setActive(current);
    };
    const io = new IntersectionObserver(update, {
      rootMargin: "-40% 0px -59% 0px",
      threshold: [0, 1],
    });
    els.forEach((el) => io.observe(el));
    update();
    return () => io.disconnect();
  }, [sections]);

  const go = (e: MouseEvent, id: string) => {
    e.preventDefault();
    history.replaceState(null, "", `#${id}`);
    scrollToId(lenis, id);
  };

  return (
    <nav aria-label="Case study sections" className="hidden lg:block">
      <div className="sticky top-24">
        <div className="relative pl-4">
          {/* Reading progress */}
          <span aria-hidden className="absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-surface-3" />
          <motion.span
            aria-hidden
            className="absolute top-0 bottom-0 left-0 w-0.5 origin-top rounded-full"
            style={{ scaleY: reduced ? scrollYProgress : progress, backgroundColor: color }}
          />
          <ul className="space-y-1">
            {sections.map((s) => {
              const on = s.id === active;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => go(e, s.id)}
                    aria-current={on ? "location" : undefined}
                    className={`title-4 relative flex min-h-11 items-center rounded-full px-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      on ? "text-fg" : "text-muted hover:text-fg"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="progress-pill"
                        className="absolute inset-0 rounded-full bg-surface-3"
                        transition={reduced ? { duration: 0 } : tLayout}
                      />
                    )}
                    <span className="relative">{s.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}
