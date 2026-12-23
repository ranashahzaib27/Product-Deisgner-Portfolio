"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { gsap, ScrollTrigger, SCRUB } from "@/lib/gsap";

/** Where a card comes to rest, clear of the navigation. */
export const STACK_TOP = 88;
/** Room kept under a card for it to count as fitting. */
const FOOT = 12;

/**
 * Phones and tablets: each project card sticks under the navigation while the
 * next one slides over it, settling to 0.96 as it is covered. Only when every
 * card fits the screen, since a taller card could never be read to its end.
 * The cards share one height, so nothing shows from under the card on top.
 */
export function useCardStack(on: boolean, key: string) {
  const list = useRef<HTMLUListElement>(null);
  const [fits, setFits] = useState(false);
  const lenis = useLenis();
  const stack = on && fits;

  useEffect(() => {
    const ul = list.current;
    if (!on || !ul) return;
    let width = 0;
    const measure = () => {
      // A phone's address bar changes the height alone; that must not restack the page mid-scroll
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      ul.style.removeProperty("--card-h");
      const h = Math.max(...Array.from(ul.children, (li) => (li as HTMLElement).offsetHeight));
      const ok = STACK_TOP + h + FOOT <= window.innerHeight;
      if (ok) ul.style.setProperty("--card-h", `${h}px`);
      setFits(ok);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      ul.style.removeProperty("--card-h");
    };
  }, [on, key]);

  useEffect(() => {
    const ul = list.current;
    if (!stack || !ul) return;
    const ctx = gsap.context(() => {
      const items = Array.from(ul.children) as HTMLElement[];
      items.slice(0, -1).forEach((li, i) => {
        const next = items[i + 1];
        gsap.to(li.querySelector("[data-card]"), {
          scale: 0.96,
          ease: "none",
          // Measured from the list, which does not stick
          scrollTrigger: {
            trigger: ul,
            start: () => `top+=${(i + 1) * (next.offsetHeight + gap(ul))} bottom`,
            end: () => `top+=${(i + 1) * (next.offsetHeight + gap(ul))} ${STACK_TOP}`,
            scrub: SCRUB,
            invalidateOnRefresh: true,
          },
        });
      });
    }, ul);
    ScrollTrigger.refresh(true);
    return () => ctx.revert();
  }, [stack, key]);

  /** Keyboard focus on a covered card scrolls back to where that card is on top. */
  const uncover = (i: number) => {
    const ul = list.current;
    const li = ul?.children[i] as HTMLElement | undefined;
    if (!ul || !li) return;
    const y = window.scrollY + ul.getBoundingClientRect().top + i * (li.offsetHeight + gap(ul)) - STACK_TOP;
    if (lenis) lenis.scrollTo(y, { duration: 0.6 });
    else window.scrollTo({ top: y });
  };

  return { list, stack, uncover };
}

const gap = (ul: HTMLElement) => parseFloat(getComputedStyle(ul).rowGap) || 0;
