"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, motionOK } from "@/lib/gsap";

type Props = { children: ReactNode; className?: string };

/**
 * A panel that grows into place as it scrolls up into view, scrubbed to the
 * scrollbar with GSAP ScrollTrigger. Still for reduced motion.
 */
export function ScrollScale({ children, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(motionOK, () => {
      gsap.fromTo(
        ref.current,
        { scale: 0.92 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 55%", scrub: true } },
      );
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
