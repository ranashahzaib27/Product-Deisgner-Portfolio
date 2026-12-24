"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Media query hook that is safe across server render and hydration: the
 * server snapshot is always false, and the client re-renders with the real
 * value right after hydration.
 */
function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True on devices with a precise pointer that can hover (desktop). */
export function usePointerFine() {
  return useMedia("(hover: hover) and (pointer: fine)");
}

/** True when the user prefers reduced motion. */
export function useReduced() {
  return useMedia("(prefers-reduced-motion: reduce)");
}

/**
 * Rich, pointer driven motion (tilt, parallax, drag, cursor, magnet) is only
 * enabled on fine pointers when the user has not asked for reduced motion.
 */
export function useRichMotion() {
  const fine = usePointerFine();
  const reduced = useReduced();
  return fine && !reduced;
}

type Connection = EventTarget & { saveData?: boolean };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;

/** True when the browser's data saver is on, where the browser can say so. */
export function useSaveData() {
  return useSyncExternalStore(
    (onChange) => {
      const c = connection();
      c?.addEventListener?.("change", onChange);
      return () => c?.removeEventListener?.("change", onChange);
    },
    () => connection()?.saveData === true,
    () => false,
  );
}

export function useMediaQuery(query: string) {
  return useMedia(query);
}

/** True once the page has scrolled past `y` pixels. State only, nothing is tied to the scroll position. */
export function useScrolledPast(y: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const check = () => setPast(window.scrollY > y);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [y]);
  return past;
}
