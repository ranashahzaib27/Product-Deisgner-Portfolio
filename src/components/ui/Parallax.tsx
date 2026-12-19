"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, motionOK } from "@/lib/gsap";

/**
 * Scroll parallax on GSAP ScrollTrigger. Transform only, scrubbed to the
 * scrollbar so it runs back on the way up, and set up only inside a
 * prefers-reduced-motion: no-preference media query, so anyone who asks for
 * less motion gets still pictures.
 */

/**
 * A clipping frame whose picture drifts slower than the page: the picture is
 * drawn a little larger than the frame and slides by `depth` percent of its
 * height across the frame's trip through the viewport.
 */
export function ParallaxFrame({ children, className = "", depth = 8 }: { children: ReactNode; className?: string; depth?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(motionOK, () => {
      gsap.fromTo(
        inner.current,
        { yPercent: -depth / 2, scale: 1 + depth / 100 },
        {
          yPercent: depth / 2,
          scale: 1 + depth / 100,
          ease: "none",
          scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, [depth]);
  return (
    <div ref={frame} className={`overflow-hidden ${className}`}>
      <div ref={inner} className="relative size-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

/**
 * A layer that moves at its own speed as it scrolls by. Positive `speed`
 * rises faster than the page, negative lags behind it; the value is pixels
 * over the layer's whole trip through the viewport.
 */
export function ParallaxLayer({ children, className = "", speed = 60 }: { children: ReactNode; className?: string; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(motionOK, () => {
      gsap.fromTo(
        ref.current,
        { y: speed / 2 },
        {
          y: -speed / 2,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, [speed]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
