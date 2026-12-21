"use client";

import { useEffect, useState } from "react";

/**
 * A personal link for each application: `?for=Acme` greets that company by
 * name, and `?start=qsap` picks the case study to suggest first. Kept for the
 * visit in sessionStorage, so the greeting survives moving between pages.
 */
export type Visitor = { company?: string; start?: string };
const KEY = "visitor";

/** Letters, numbers, spaces and a little punctuation, at most 40 characters. Anything else is dropped. */
const clean = (v: string | null) => {
  if (!v) return undefined;
  const s = v.replace(/[-_]+/g, " ").replace(/[^\p{L}\p{N} &.'+]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40);
  return s || undefined;
};

export function useVisitor(): Visitor {
  const [v, setV] = useState<Visitor>({});
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let next: Visitor = { company: clean(q.get("for")), start: q.get("start")?.replace(/[^a-z-]/g, "") || undefined };
    try {
      if (next.company || next.start) sessionStorage.setItem(KEY, JSON.stringify(next));
      else next = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    } catch {
      /* storage blocked: use the URL alone */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL and storage are only readable after mount
    setV(next);
  }, []);
  return v;
}
