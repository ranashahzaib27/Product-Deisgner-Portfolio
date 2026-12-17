"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";

/**
 * Native scrolling only. The page is never steered by script: this is a small
 * shim with the few calls the menus and dialogs need (lock, unlock, go to).
 */
export type ScrollControl = {
  stop: () => void;
  start: () => void;
  scrollTo: (target: number | HTMLElement, opts?: { offset?: number; immediate?: boolean }) => void;
};

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const control: ScrollControl = {
  stop: () => {
    document.documentElement.style.overflow = "hidden";
  },
  start: () => {
    document.documentElement.style.overflow = "";
  },
  scrollTo: (target, { offset = 0, immediate = false } = {}) => {
    const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: immediate || prefersReduced() ? "auto" : "smooth" });
  },
};

const ScrollContext = createContext<ScrollControl>(control);

export const useLenis = () => useContext(ScrollContext);

/** Scroll to an element id, then hand it focus for keyboard and screen reader users. */
export function scrollToId(scroll: ScrollControl | null, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  (scroll ?? control).scrollTo(el, { offset: -96 });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // A hash on arrival scrolls to its section below the fixed header
  useEffect(() => {
    if (!window.location.hash) return;
    const id = window.location.hash.slice(1);
    requestAnimationFrame(() => scrollToId(control, id));
  }, [pathname]);

  return <ScrollContext.Provider value={control}>{children}</ScrollContext.Provider>;
}
