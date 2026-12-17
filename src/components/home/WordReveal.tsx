"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/lib/hooks";

type Props = {
  /** Lines of the statement. Each line is broken on wider screens. */
  lines: string[];
  className?: string;
  /** Called with true once every word is lit, and false when the reader scrolls back above it. */
  onDone?: (done: boolean) => void;
};

/**
 * Each word goes from 60% to full opacity, in reading order, as it crosses a
 * trigger line 60% down the viewport. Words that cross in the same frame are
 * staggered 40ms apart so a whole line never flips at once. One
 * IntersectionObserver, no scroll listeners.
 */
export function WordReveal({ lines, className = "", onDone }: Props) {
  const reduced = useReduced();
  const words = lines.flatMap((line, li) =>
    line.split(" ").map((w, wi, arr) => ({ w, br: wi === arr.length - 1 && li < lines.length - 1 })),
  );
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const [lit, setLit] = useState<boolean[]>(() => words.map(() => false));
  const [delays, setDelays] = useState<number[]>(() => words.map(() => 0));

  useEffect(() => {
    if (reduced) return;
    const io = new IntersectionObserver(
      (entries) => {
        const updates: { i: number; on: boolean }[] = [];
        entries.forEach((e) => {
          const i = Number((e.target as HTMLElement).dataset.i);
          const rootTop = e.rootBounds?.top ?? 0;
          // Lit when above the trigger line, including after scrolling past the top
          const on = e.isIntersecting || e.boundingClientRect.top < rootTop;
          updates.push({ i, on });
        });
        updates.sort((a, b) => a.i - b.i);
        setDelays((d) => {
          const next = [...d];
          let order = 0;
          updates.forEach((u) => {
            next[u.i] = u.on ? Math.min(order++ * 40, 400) : 0;
          });
          return next;
        });
        setLit((l) => {
          const next = [...l];
          updates.forEach((u) => (next[u.i] = u.on));
          return next;
        });
      },
      { rootMargin: "0px 0px -40% 0px", threshold: 0 },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [reduced]);

  const allLit = reduced || lit.every(Boolean);
  useEffect(() => {
    onDone?.(allLit);
  }, [allLit, onDone]);

  const text = lines.join(" ");

  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      {words.map(({ w, br }, i) => (
        <span key={i} aria-hidden>
          <span
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-i={i}
            style={{
              opacity: reduced || lit[i] ? 1 : 0.6,
              transition: reduced ? "none" : "opacity 600ms cubic-bezier(0.22,1,0.36,1)",
              transitionDelay: `${delays[i]}ms`,
            }}
          >
            {w}
          </span>
          {br ? <br className="hidden sm:block" /> : null}
          {i < words.length - 1 && !br ? " " : br ? <span className="sm:hidden"> </span> : null}
        </span>
      ))}
    </p>
  );
}
