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
  // There is no intro any more, so the page counts as ready from the start
  if (done === null) done = true;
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
 * The intro's mascot flies up into the nav logo's place. While it is in the
 * air the nav logo stays hidden, then takes over when it lands.
 * none: no hand-off (repeat visit, skipped intro), the logo runs its own entrance.
 */
export type Handoff = "none" | "flying" | "landed";
let handoff: Handoff = "none";
const handoffListeners = new Set<() => void>();

export function setHandoff(v: Handoff) {
  handoff = v;
  handoffListeners.forEach((l) => l());
}

export function useHandoff() {
  return useSyncExternalStore(
    (cb) => {
      handoffListeners.add(cb);
      return () => handoffListeners.delete(cb);
    },
    () => handoff,
    () => "none" as Handoff,
  );
}
