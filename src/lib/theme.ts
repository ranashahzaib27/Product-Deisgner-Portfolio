"use client";

import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

const KEY = "theme";
const listeners = new Set<() => void>();


function read(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function apply(next: Theme) {
  const root = document.documentElement;
  if (next === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#ffffff" : "#000000");
  try {
    localStorage.setItem(KEY, next);
  } catch {}
  listeners.forEach((l) => l());
}

/** Switches theme with a short crossfade where the browser supports it. */
export function setTheme(next: Theme) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (reduced || !doc.startViewTransition) return apply(next);
  const root = document.documentElement;
  root.classList.add("theme-switching");
  doc.startViewTransition(() => apply(next)).finished.finally(() => root.classList.remove("theme-switching"));
}

export function toggleTheme() {
  setTheme(read() === "light" ? "dark" : "light");
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "dark",
  );
}
