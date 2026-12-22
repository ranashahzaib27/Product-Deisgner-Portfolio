"use client";

import type { MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/base";
import { deskScreens } from "@/lib/desk";
import { getProject } from "@/lib/projects";
import { DeskWorld, type DeskMode, type Hit, type Spot } from "./world";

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

const order: Hit[] = ["screen", "lamp", "calendar", "mug", "keyboard"];

/** What each dot says it does. */
function labelFor(kind: Hit, name: string) {
  return {
    screen: `Open ${name}`,
    lamp: "Pull the lamp cord",
    calendar: "Next project",
    mug: "Coffee break",
    keyboard: "Type something",
  }[kind];
}

/**
 * Mounts the 3D desk on a canvas. Loaded on its own, after the page, so three.js
 * never weighs on the first paint. It only draws while it is on screen and the
 * tab is visible.
 */
export default function DeskCanvas({ mode, progress, index, company = "", lite = false, light = false, lampTaps = 0, onOpen, onLamp, onNext, onReady, onFail, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<DeskWorld | null>(null);
  // Dots over the canvas: moved straight in the DOM each frame, never through React state
  const dots = useRef<Partial<Record<Hit, HTMLButtonElement | null>>>({});
  const [hovered, setHovered] = useState<Hit | null>(null);
  const [tapped, setTapped] = useState<Partial<Record<Hit, boolean>>>({});
  const [flash, setFlash] = useState<Hit | null>(null);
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
        onHover: (k) => setHovered(k),
        onSpots: (spots: Spot[]) => {
          for (const sp of spots) {
            const el = dots.current[sp.kind];
            if (!el) continue;
            el.style.transform = `translate(${sp.x}px, ${sp.y}px)`;
            const on = sp.show ? "1" : "0";
            if (el.dataset.on !== on) {
              el.dataset.on = on;
              el.style.opacity = on;
              el.style.pointerEvents = sp.show ? "auto" : "none";
              el.tabIndex = sp.show ? 0 : -1;
            }
          }
        },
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

  const name = getProject(deskScreens[index]?.slug ?? "")?.name ?? "the case study";
  const press = (k: Hit) => {
    world.current?.act(k);
    setTapped((t) => ({ ...t, [k]: true }));
    setFlash(k);
    window.setTimeout(() => setFlash((f) => (f === k ? null : f)), 1600);
  };

  return (
    <>
      <canvas ref={canvas} aria-hidden className={className} />
      {/* A dot on everything you can tap: it pulses until it has been tried, and says what it does */}
      {mode !== "still" && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" role="group" aria-label="Things on the desk">
          {order.map((k) => {
            const label = labelFor(k, name);
            const showLabel = hovered === k || flash === k;
            return (
              <button
                key={k}
                ref={(el) => {
                  dots.current[k] = el;
                }}
                type="button"
                data-on="0"
                tabIndex={-1}
                onClick={() => press(k)}
                onPointerEnter={() => setHovered(k)}
                onPointerLeave={() => setHovered(null)}
                aria-label={label}
                className="group absolute top-0 left-0 -mt-[22px] -ml-[22px] flex size-11 items-center justify-center opacity-0 transition-opacity duration-300"
                style={{ pointerEvents: "none" }}
              >
                <span className="relative flex size-3">
                  {!tapped[k] && <span className="absolute inset-0 animate-ping rounded-full bg-white/70 motion-reduce:animate-none" />}
                  <span className="relative size-3 rounded-full border-2 border-black/30 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.35)]" />
                </span>
                <span
                  className={`caption-1 pointer-events-none absolute left-9 whitespace-nowrap rounded-full bg-white px-3 py-1 text-black shadow-[0_6px_16px_rgba(0,0,0,0.25)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
                    showLabel ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
