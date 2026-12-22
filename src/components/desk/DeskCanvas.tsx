"use client";

import type { MotionValue } from "framer-motion";
import { useEffect, useRef } from "react";
import { withBase } from "@/lib/base";
import { deskScreens } from "@/lib/desk";
import { getProject } from "@/lib/projects";
import { DeskWorld, type DeskMode } from "./world";

type Props = {
  mode: DeskMode;
  /** Scroll progress through the pinned section, 0 to 1 (pinned mode) */
  progress?: MotionValue<number>;
  /** Screen to show (compact and still modes) */
  index: number;
  company?: string;
  /** The site's light theme */
  light?: boolean;
  /** Phones and tablets: a lighter scene */
  lite?: boolean;
  /** Goes up by one for each press of the lamp button outside the canvas */
  lampTaps?: number;
  onOpen: (slug: string) => void;
  onLamp: (on: boolean) => void;
  /** The desk calendar was tapped */
  onNext?: () => void;
  onReady: () => void;
  onFail: () => void;
  className?: string;
};

/**
 * Mounts the 3D desk on a canvas. Loaded on its own, after the page, so three.js
 * never weighs on the first paint. It only draws while it is on screen and the
 * tab is visible.
 */
export default function DeskCanvas({ mode, progress, index, company = "", lite = false, light = false, lampTaps = 0, onOpen, onLamp, onNext, onReady, onFail, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<DeskWorld | null>(null);
  // Callbacks change identity on every render; the world keeps the latest
  const cbs = useRef({ onOpen, onLamp, onNext, onReady, onFail });
  useEffect(() => {
    cbs.current = { onOpen, onLamp, onNext, onReady, onFail };
  });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let w: DeskWorld;
    try {
      w = new DeskWorld({
        canvas: el,
        mode,
        lite,
        screens: deskScreens.map((s) => {
          const p = getProject(s.slug);
          return {
            ...s,
            urls: (Array.isArray(s.src) ? s.src : [s.src]).map(withBase),
            name: p?.name ?? s.slug,
            sub: [p?.discipline, p?.years].filter(Boolean).join(", "),
          };
        }),
        onOpen: (slug) => cbs.current.onOpen(slug),
        onLamp: (on) => cbs.current.onLamp(on),
        onNext: () => cbs.current.onNext?.(),
        onReady: () => cbs.current.onReady(),
      });
    } catch {
      cbs.current.onFail();
      return;
    }
    world.current = w;

    let inView = false;
    const sync = () => {
      if (inView && !document.hidden && mode !== "still") w.start();
      else w.stop();
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => w.resize());
    ro.observe(el);
    document.addEventListener("visibilitychange", sync);

    let unsub = () => {};
    if (mode === "pinned" && progress) {
      w.setProgress(progress.get());
      unsub = progress.on("change", (v) => w.setProgress(v));
    }

    return () => {
      unsub();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      w.dispose();
      world.current = null;
    };
  }, [mode, progress, lite]);

  useEffect(() => {
    const w = world.current;
    if (!w) return;
    w.show(index);
    if (mode !== "pinned") w.setPower(true);
    if (mode === "still") w.renderNow();
  }, [index, mode]);

  useEffect(() => {
    world.current?.setLight(light);
  }, [light, mode, progress, lite]);

  // Each press of the lamp button is one tap on the lamp
  const taps = useRef(lampTaps);
  useEffect(() => {
    if (lampTaps === taps.current) return;
    taps.current = lampTaps;
    world.current?.toggleLamp();
  }, [lampTaps]);

  useEffect(() => {
    world.current?.setNote(company);
    if (mode === "still") world.current?.renderNow();
  }, [company, mode]);

  return <canvas ref={canvas} aria-hidden className={className} />;
}
