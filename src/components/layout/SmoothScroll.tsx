"use client";

import Lenis from "lenis";
import { cubicBezier } from "framer-motion";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { ScrollTrigger } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

export const useLenis = () => useContext(LenisContext);

const easing = cubicBezier(...ease);

/** Scroll smoothly to an element id, falling back to native scrolling. */
export function scrollToId(lenis: Lenis | null, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -96, duration: 1.1, easing });
  else el.scrollIntoView({ behavior: "auto", block: "start" });
  // Move focus for keyboard and screen reader users without a second jump
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReduced();
  const pathname = usePathname();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const instance = new Lenis({ autoRaf: true, lerp: 0.1 });
    // Keep GSAP scroll effects in step with the smoothed scroll position
    instance.on("scroll", ScrollTrigger.update);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);
    return () => {
      instance.destroy();
      setLenis(null);
    };
  }, [reduced]);

  // When the page changes height (a section swaps in, an answer opens), measure the scroll effects again
  useEffect(() => {
    if (reduced) return;
    let height = document.body.offsetHeight;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.offsetHeight;
      if (Math.abs(h - height) < 2) return;
      height = h;
      window.clearTimeout(timer);
      // true: wait until scrolling has stopped
      timer = window.setTimeout(() => ScrollTrigger.refresh(true), 200);
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, [reduced]);

  // New route: start at the top unless we are heading to an anchor
  useEffect(() => {
    if (!lenis) return;
    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      requestAnimationFrame(() => scrollToId(lenis, id));
    } else {
      lenis.scrollTo(0, { immediate: true, force: true });
    }
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
