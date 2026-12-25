"use client";

import { animate, useMotionTemplate, useMotionValue, type MotionValue } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore, type RefObject } from "react";
import { useReduced } from "@/lib/hooks";
import { ease, spring } from "@/lib/motion";

type Edge = "top" | "right" | "bottom" | "left";
type Insets = Record<Edge, number>;
const edges: Edge[] = ["top", "right", "bottom", "left"];

const noop = () => () => {};
/** False in the server's HTML and while it hydrates, true from then on. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * Cuts a layer down to a pill around one of the `data-glide` children of `box`,
 * and glides the cut to the next one. The edge in front moves off first and the
 * one behind catches up, so the pill stretches on the way and settles to size.
 * The layer itself never moves or resizes: only its clip-path changes.
 */
export function useGlide(box: RefObject<HTMLElement | null>, target: string | null, radius = "999px") {
  const reduced = useReduced();
  const top = useMotionValue(0);
  const right = useMotionValue(0);
  const bottom = useMotionValue(0);
  const left = useMotionValue(0);
  const opacity = useMotionValue(0);
  const values = useMemo<Record<Edge, MotionValue<number>>>(() => ({ top, right, bottom, left }), [top, right, bottom, left]);
  const clipPath = useMotionTemplate`inset(${top}px ${right}px ${bottom}px ${left}px round ${radius})`;
  /** Where the pill rests or is heading, null while it is out of sight */
  const at = useRef<Insets | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;

    const measure = (): Insets | null => {
      const t = Array.from(el.querySelectorAll<HTMLElement>("[data-glide]")).find((n) => n.dataset.glide === target);
      if (!t || !t.offsetWidth) return null;
      return {
        top: t.offsetTop,
        left: t.offsetLeft,
        right: el.clientWidth - t.offsetLeft - t.offsetWidth,
        bottom: el.clientHeight - t.offsetTop - t.offsetHeight,
      };
    };

    const go = (jump: boolean) => {
      const from = at.current;
      const to = measure();
      if (from && to && edges.every((e) => from[e] === to[e])) return;
      at.current = to;
      if (!to) {
        animate(opacity, 0, { duration: reduced ? 0 : 0.15, ease });
        return;
      }
      if (!from || jump || reduced) {
        edges.forEach((e) => values[e].jump(to[e]));
        animate(opacity, 1, { duration: reduced || jump ? 0 : 0.15, ease });
        return;
      }
      opacity.jump(1);
      // To another row the pill keeps its size, or it would sweep over both rows
      const sameLine = from.top === to.top || from.left === to.left;
      edges.forEach((e) => {
        // An inset that gets smaller is an edge moving outwards, the one in front
        const lead = sameLine && to[e] < from[e];
        animate(values[e], to[e], lead ? spring.glideLead : spring.glideTrail);
      });
    };

    go(false);
    // A new width, a wrapped row or the web font arriving moves the tabs without a choice being made
    const ro = new ResizeObserver(() => go(true));
    ro.observe(el);
    el.querySelectorAll("[data-glide]").forEach((n) => ro.observe(n));
    return () => ro.disconnect();
  }, [box, target, reduced, values, opacity]);

  useEffect(() => () => edges.forEach((e) => values[e].stop()), [values]);

  return { clipPath, opacity };
}

