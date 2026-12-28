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

/**
 * While the intro plays it uncovers the real hero, one part at a time. So the
 * nav logo and the hero copy have to stand in place under the cover, with no
 * entrance of their own. This turns on when the intro starts. It stays off on
 * repeat visits and deep links, where they run their usual entrance.
 */
let built = false;
const builtListeners = new Set<() => void>();

export function markHeroBuilt() {
  built = true;
  builtListeners.forEach((l) => l());
}

export function useHeroBuilt() {
  return useSyncExternalStore(
    (cb) => {
      builtListeners.add(cb);
      return () => builtListeners.delete(cb);
    },
    () => built,
    () => false,
  );
}
