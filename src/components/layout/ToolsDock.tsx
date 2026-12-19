"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/** How far, in pixels, the cursor's pull reaches, and how much the nearest pill grows. */
const REACH = 140;
const GROW = 0.22;

/**
 * The tools list as a magnetic dock: as a mouse passes over it, each pill
 * grows on a smooth bell curve of its distance from the cursor, so the
 * nearest one is largest and the rest fall away evenly. Mouse only, and still
 * for anyone who asks for reduced motion.
 */
export function ToolsDock({ tools }: { tools: readonly string[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const items = Array.from(ul.querySelectorAll<HTMLElement>("[data-tool]"));
      const setters = items.map((el) => gsap.quickTo(el, "scale", { duration: 0.35, ease: "power3.out" }));
      const move = (e: PointerEvent) => {
        items.forEach((el, n) => {
          const r = el.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          setters[n](1 + GROW * Math.exp(-((d / REACH) ** 2) * 2));
        });
      };
      const leave = () => setters.forEach((set) => set(1));
      ul.addEventListener("pointermove", move);
      ul.addEventListener("pointerleave", leave);
      return () => {
        ul.removeEventListener("pointermove", move);
        ul.removeEventListener("pointerleave", leave);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <ul ref={list} className="flex flex-wrap gap-2 py-1" aria-label="Tools I use">
      {tools.map((t) => (
        <li key={t} data-tool className="caption-2 origin-bottom rounded-full border border-surface-3 bg-surface-1 px-3 py-1.5">
          {t}
        </li>
      ))}
    </ul>
  );
}
