"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import type { Note } from "@/lib/projects";

/**
 * Numbered dots over a screenshot. Each opens a short note explaining the
 * design decision behind that part of the screen. On small screens the note
 * shows below the image instead of floating over it.
 */
export function Hotspots({ notes, color }: { notes: Note[]; color: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const reduced = useReduced();
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = open === null ? null : notes[open];

  return (
    <div ref={wrap}>
      <div className="pointer-events-none absolute inset-0">
        {notes.map((n, i) => {
          const on = open === i;
          const left = n.x > 55;
          return (
            <div key={i} className="absolute" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
              <button
                type="button"
                onClick={() => setOpen(on ? null : i)}
                aria-expanded={on}
                aria-controls={`${id}-note-${i}`}
                aria-label={`Design note ${i + 1} of ${notes.length}: ${n.title}`}
                className="pointer-events-auto absolute top-0 left-0 inline-flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
              >
                {!reduced && !on && (
                  <span
                    aria-hidden
                    className="absolute size-6 animate-[hotspot_2.4s_cubic-bezier(0.22,1,0.36,1)_infinite] rounded-full"
                    style={{ backgroundColor: color, animationDelay: `${i * 0.3}s` }}
                  />
                )}
                <motion.span
                  aria-hidden
                  className="caption-3 relative inline-flex size-6 items-center justify-center rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
                  animate={{ scale: on ? 1.15 : 1 }}
                  transition={{ duration: 0.2, ease }}
                  style={{ backgroundColor: on ? "#000000" : "#FFFFFF", color: on ? "#FFFFFF" : "#000000" }}
                >
                  {i + 1}
                </motion.span>
              </button>

              {/* Floating note, larger screens */}
              <AnimatePresence>
                {on && (
                  <motion.div
                    id={`${id}-note-${i}`}
                    role="note"
                    data-glass className={`pointer-events-auto absolute top-0 z-10 hidden w-64 -translate-y-1/2 rounded-2xl border border-white/10 bg-black/90 p-4 text-left backdrop-blur-md sm:block ${
                      left ? "right-6" : "left-6"
                    }`}
                    initial={{ opacity: 0, scale: reduced ? 1 : 0.96, x: reduced ? 0 : left ? 8 : -8 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15, ease } }}
                    transition={{ duration: 0.25, ease }}
                  >
                    <p className="title-4 text-fg">{n.title}</p>
                    <p className="caption-2 mt-1 text-muted">{n.body}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Note below the image, small screens */}
      <div aria-live="polite" className="sm:hidden">
        <AnimatePresence mode="wait" initial={false}>
          {active && open !== null && (
            <motion.div
              key={open}
              id={`${id}-m-${open}`}
              className="mt-3 rounded-2xl border border-surface-3 bg-surface-1 p-4"
              initial={{ opacity: 0, y: reduced ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15, ease } }}
              transition={{ duration: 0.25, ease }}
            >
              <p className="title-4 text-fg">
                {open + 1}. {active.title}
              </p>
              <p className="caption-2 mt-1 text-muted">{active.body}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
