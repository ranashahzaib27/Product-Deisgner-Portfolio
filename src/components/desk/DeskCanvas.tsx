"use client";

import type { MotionValue } from "framer-motion";
import { useEffect, useRef } from "react";
import { withBase } from "@/lib/base";
import { deskScreens } from "@/lib/desk";
import { DeskWorld, type DeskMode } from "./world";

type Props = {
  mode: DeskMode;
  /** Scroll progress through the pinned section, 0 to 1 (pinned mode) */
  progress?: MotionValue<number>;
  /** Screen to show (compact and still modes) */
  index: number;
  company?: string;
  onOpen: (slug: string) => void;
  onLamp: (on: boolean) => void;
  onReady: () => void;
  onFail: () => void;
  className?: string;
};

/**
 * Mounts the 3D desk on a canvas. Loaded on its own, after the page, so three.js
 * never weighs on the first paint. It only draws while it is on screen and the
 * tab is visible.
 */
export default function DeskCanvas({ mode, progress, index, company = "", onOpen, onLamp, onReady, onFail, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<DeskWorld | null>(null);
  // Callbacks change identity on every render; the world keeps the latest
  const cbs = useRef({ onOpen, onLamp, onReady, onFail });
  useEffect(() => {
    cbs.current = { onOpen, onLamp, onReady, onFail };
  });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let w: DeskWorld;
    try {
      w = new DeskWorld({
        canvas: el,
        mode,
        screens: deskScreens.map((s) => ({ ...s, urls: (Array.isArray(s.src) ? s.src : [s.src]).map(withBase) })),
        onOpen: (slug) => cbs.current.onOpen(slug),
        onLamp: (on) => cbs.current.onLamp(on),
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
  }, [mode, progress]);

  useEffect(() => {
    const w = world.current;
    if (!w) return;
    w.show(index);
    if (mode !== "pinned") w.setPower(true);
    if (mode === "still") w.renderNow();
  }, [index, mode]);

  useEffect(() => {
    world.current?.setNote(company);
    if (mode === "still") world.current?.renderNow();
  }, [company, mode]);

  return <canvas ref={canvas} aria-hidden className={className} />;
}
