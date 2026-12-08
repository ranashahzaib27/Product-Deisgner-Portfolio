"use client";

import { useSyncExternalStore } from "react";

/**
 * Tracks whether the opening intro has finished, so the hero can hold its
 * entrance until the curtain lifts. The intro runs once per session; the
 * inline head script marks <html data-intro="skip"> for repeat visits and
 * reduced motion, in which case it counts as done from the start.
 */
let done: boolean | null = null;
const listeners = new Set<() => void>();

function read() {
  if (done === null) done = document.documentElement.dataset.intro === "skip";
  return done;
}

export function markIntroDone() {
  done = true;
  try {
    sessionStorage.setItem("intro-seen", "1");
  } catch {}
  document.documentElement.dataset.intro = "skip";
  listeners.forEach((l) => l());
}

export function useIntroDone() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => false,
  );
}

/** Runs before paint: repeat visits and reduced motion never see the intro. */
export const introHeadScript = `try{if(sessionStorage.getItem("intro-seen")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch(e){}`;
