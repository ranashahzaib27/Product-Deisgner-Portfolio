"use client";

import { useEffect, useState } from "react";

/** Small things to find on the site. Each is a real feature, so finding it is also learning how the site works. */
export const secrets = {
  wave: "You made me wave",
  theme: "You found the light theme",
  command: "You opened the command menu",
  ask: "You opened Ask me",
  lamp: "You switched off the desk lamp",
} as const;

export type SecretId = keyof typeof secrets;
const KEY = "secrets-found";
const EVENT = "secret-found";

const read = (): SecretId[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};

/** Mark a secret as found. Only the first find of each one announces itself. */
export function findSecret(id: SecretId) {
  if (typeof window === "undefined") return;
  const found = read();
  if (found.includes(id)) return;
  const next = [...found, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: still announce it */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { id, count: next.length } }));
}

/** The latest find, for the toast, and the running count. */
export function useSecretFinds(onFind: (id: SecretId, count: number) => void) {
  useEffect(() => {
    const h = (e: Event) => {
      const { id, count } = (e as CustomEvent<{ id: SecretId; count: number }>).detail;
      onFind(id, count);
    };
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, [onFind]);
}

export function useSecretCount() {
  const [n, setN] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setN(read().length);
    const h = (e: Event) => setN((e as CustomEvent<{ count: number }>).detail.count);
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
  return n;
}
