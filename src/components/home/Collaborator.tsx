"use client";

import { motion, useAnimate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { NameTag, PointerArrow } from "@/components/layout/Cursor";
import { useMediaQuery, useRichMotion } from "@/lib/hooks";
import { useHeroBuilt, useIntroDone } from "@/lib/intro";
import { site } from "@/lib/site";

/** Where the tour stops, as a point inside each marked element (0 to 1). */
const stops = [
  { id: "heading", fx: 0.86, fy: 0.3 },
  { id: "deck", fx: 0.3, fy: 0.42 },
  { id: "cta", fx: 0.82, fy: 0.75 },
] as const;

/**
 * A second cursor in the hero, tagged with my name, as if we were both in the
 * same design file. It glides in, visits the headline and the work, and comes
 * to rest by the call to action. It runs once, in under five seconds, and then
 * stays still. After the opening intro, where the same cursor has just built the
 * page, it skips the tour and takes over by the call to action. Wide desktop
 * screens only; never under reduced motion.
 */
export function Collaborator() {
  const rich = useRichMotion();
  const wide = useMediaQuery("(min-width: 1280px)");
  const ready = useIntroDone();
  const built = useHeroBuilt();
  const [scope, animate] = useAnimate();
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const on = rich && wide && ready;

  useEffect(() => {
    if (!on) return;
    const section = box.current?.parentElement;
    if (!section) return;
    let cancelled = false;

    const pointFor = (id: string, fx: number, fy: number) => {
      const host = section.querySelector<HTMLElement>(`[data-collab="${id}"]`);
      // On the call to action, aim at the button itself rather than its row
      const el = id === "cta" ? (host?.querySelector<HTMLElement>("button, a") ?? host) : host;
      if (!el) return null;
      const s = section.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - s.left + r.width * fx, y: r.top - s.top + r.height * fy };
    };

    const run = async () => {
      if (built) {
        const cta = stops[stops.length - 1];
        const p = pointFor(cta.id, cta.fx, cta.fy);
        if (!p || !scope.current) return;
        await animate(scope.current, { x: p.x, y: p.y, opacity: 1 }, { duration: 0 });
        if (!cancelled) setShown(true);
        return;
      }
      // Let the headline settle and the cards finish dealing first
      await new Promise((r) => setTimeout(r, 1400));
      if (cancelled || !scope.current) return;
      const s = section.getBoundingClientRect();
      const glide = { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const };
      await animate(scope.current, { x: s.width + 40, y: s.height * 0.28, opacity: 0 }, { duration: 0 });
      setShown(true);
      await animate(scope.current, { opacity: 1 }, { duration: 0.2 });
      for (const stop of stops) {
        const p = pointFor(stop.id, stop.fx, stop.fy);
        if (cancelled || !p || !scope.current) return;
        await animate(scope.current, { x: p.x, y: p.y }, glide);
        if (stop.id !== "cta") await new Promise((r) => setTimeout(r, 450));
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [on, built, animate, scope]);

  if (!on) return null;

  return (
    <div ref={box} aria-hidden className="pointer-events-none absolute inset-0 z-20 hidden xl:block">
      <motion.div ref={scope} className="absolute top-0 left-0" style={{ opacity: 0, visibility: shown ? "visible" : "hidden" }}>
        <PointerArrow fill="#0E7C7B" stroke="#FFFFFF" />
        <NameTag bg="#0E7C7B" fg="#FFFFFF">
          {site.name}
        </NameTag>
      </motion.div>
    </div>
  );
}
