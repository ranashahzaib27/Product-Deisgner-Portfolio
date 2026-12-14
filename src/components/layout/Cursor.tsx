"use client";

import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import { useEffect, useState } from "react";
import { useRichMotion } from "@/lib/hooks";
import { ease } from "@/lib/motion";

/** The pointer shape used by multiplayer design tools, tip at 0,0. */
export function PointerArrow({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="block" style={{ marginLeft: -4, marginTop: -2 }}>
      <path
        d="M5.5 3.21V18.8c0 .45.54.67.85.35l3.86-3.86a.5.5 0 0 1 .35-.15h5.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.36Z"
        style={{ fill, stroke }}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A name tag that sits just below and right of a pointer arrow. */
export function NameTag({ children, bg, fg }: { children: React.ReactNode; bg: string; fg: string }) {
  return (
    <span
      className="caption-1 ml-3 -mt-1 inline-flex items-center rounded-full rounded-tl-sm px-2.5 py-1 whitespace-nowrap"
      style={{ backgroundColor: bg, color: fg }}
    >
      {children}
    </span>
  );
}

/**
 * The visitor's pointer, drawn like a collaborator's cursor in a design file:
 * an arrow with a "You" tag. Over elements marked data-cursor the tag reads
 * that label instead (View). Desktop only; touch and reduced motion keep the
 * native cursor.
 */
export function Cursor() {
  const enabled = useRichMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const target = (e.target as Element | null)?.closest?.("[data-cursor]");
      setLabel(target ? target.getAttribute("data-cursor") : null);
    };
    const leave = () => setVisible(false);
    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[100]" style={{ x, y }}>
      <motion.div
        className="origin-top-left"
        initial={false}
        animate={{ opacity: visible ? 1 : 0, scale: pressed ? 0.9 : 1 }}
        transition={{ duration: 0.15, ease }}
      >
        <PointerArrow fill="var(--ink)" stroke="var(--paper)" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={label ?? "you"}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15, ease }}
            className="origin-top-left"
          >
            <NameTag bg="var(--ink)" fg="var(--paper)">
              {label ?? "You"}
            </NameTag>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
