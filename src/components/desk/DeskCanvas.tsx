"use client";

import type { MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/base";
import { deskScreens } from "@/lib/desk";
import { getProject } from "@/lib/projects";
import { DeskWorld, things, type DeskMode, type Hit, type Spot } from "./world";

type Props = {
  mode: DeskMode;
  /** Scroll progress through the pinned section, 0 to 1 (pinned mode) */
  progress?: MotionValue<number>;
  /** Screen on the monitor */
  index: number;
  /** The site's light theme */
  light?: boolean;
  /** Phones and tablets: fewer pixels */
  lite?: boolean;
  /** Goes up by one for each press of the lamp button outside the canvas */
  lampTaps?: number;
  onOpen: (slug: string) => void;
  onLamp: (on: boolean) => void;
  /** Go to screen i */
  onPick: (i: number) => void;
  /** The dial turned by this many projects, part ones included; and was let go */
  onTurn?: (by: number) => void;
  onTurnEnd?: () => void;
  onReady: () => void;
  onFail: () => void;
  className?: string;
};

/** What each thing does, in the fewest words. */
function labelFor(kind: Hit, name: string) {
  return {
    lamp: "Pull the cord",
    dial: "Turn the dial",
    keyboard: "Type a project",
    mug: "Take a sip",
    calendar: "Next project",
    screen: `Open ${name}`,
  }[kind];
}

/** Keys belong to the desk only when nothing else on the page wants them. */
const spoken = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return true;
  if (!t || t === document.body || t === document.documentElement) return false;
  if (t.closest("input, textarea, select, [contenteditable], [role=dialog]")) return true;
  // A focused link or button keeps Return and the space bar
  return e.code === "Enter" || e.code === "Space";
};

/**
 * Mounts the 3D desk on a canvas. Loaded on its own, after the page, so three.js never weighs on the first
 * paint. It only draws while it is on screen and the tab is visible.
 *
 * Over the canvas there is one real button per thing, for keyboards, screen readers and fingers. They stay
 * out of sight, except for one at a time: a dot on the next thing you haven't tried yet. With a mouse, the
 * site's own pointer says what is under it.
 */
export default function DeskCanvas(props: Props) {
  const { mode, progress, index, lite = false, light = false, lampTaps = 0, className } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<DeskWorld | null>(null);
  // Moved straight in the DOM each frame, never through React state
  const dots = useRef<Partial<Record<Hit, HTMLButtonElement | null>>>({});
  const [used, setUsed] = useState<Partial<Record<Hit, boolean>>>({});
  const next = things.find((k) => !used[k]);
  const name = getProject(deskScreens[index]?.slug ?? "")?.name ?? "the case study";

  // Callbacks change on every render; the world keeps the latest
  const latest = useRef({ ...props, name });
  useEffect(() => {
    latest.current = { ...props, name };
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
        files: { json: withBase("/desk/desk.json"), bin: withBase("/desk/desk.bin"), light: (m) => withBase(`/desk/light-${m}.webp`) },
        screens: deskScreens.map((s) => {
          const p = getProject(s.slug);
          return {
            ...s,
            urls: (Array.isArray(s.src) ? s.src : [s.src]).map(withBase),
            name: p?.name ?? s.slug,
            sub: [p?.discipline, p?.years].filter(Boolean).join(", "),
          };
        }),
        onOpen: (slug) => latest.current.onOpen(slug),
        onLamp: (on) => latest.current.onLamp(on),
        onPick: (i) => latest.current.onPick(i),
        onTurn: (by) => latest.current.onTurn?.(by),
        onTurnEnd: () => latest.current.onTurnEnd?.(),
        onUse: (k) => setUsed((u) => (u[k] ? u : { ...u, [k]: true })),
        onHover: (k) => {
          if (k) el.dataset.cursor = labelFor(k, latest.current.name);
          else delete el.dataset.cursor;
        },
        onSpots: (spots: Spot[]) => {
          const width = el.clientWidth;
          for (const s of spots) {
            const dot = dots.current[s.kind];
            if (!dot) continue;
            dot.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
            const on = s.show ? "1" : "0";
            if (dot.dataset.on !== on) {
              dot.dataset.on = on;
              dot.tabIndex = s.show ? 0 : -1;
            }
            // The label goes on whichever side has room
            const side = s.x > width - 170 ? "left" : "right";
            if (dot.dataset.side !== side) dot.dataset.side = side;
          }
        },
        onReady: () => latest.current.onReady(),
        onFail: () => latest.current.onFail(),
      });
    } catch {
      latest.current.onFail();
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

    const down = (e: KeyboardEvent) => {
      if (!w.listening || spoken(e)) return;
      // The space bar still scrolls the page, unless it is part of a name being typed
      if (e.code === "Space" && w.typing) e.preventDefault();
      w.key(e.code, true);
    };
    const up = (e: KeyboardEvent) => w.key(e.code, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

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
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      w.dispose();
      world.current = null;
    };
  }, [mode, progress, lite]);

  useEffect(() => {
    world.current?.show(index);
  }, [index, mode, progress, lite]);

  useEffect(() => {
    world.current?.setLight(light);
  }, [light, mode, progress, lite]);

  // Each press of the lamp button is one pull of the cord
  const taps = useRef(lampTaps);
  useEffect(() => {
    if (lampTaps === taps.current) return;
    taps.current = lampTaps;
    world.current?.act("lamp");
  }, [lampTaps]);

  return (
    <>
      <canvas ref={canvas} aria-hidden className={className} />
      {mode !== "still" && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" role="group" aria-label="Things on the desk">
          {things.map((k) => {
            const label = labelFor(k, name);
            const hint = k === next;
            return (
              <button
                key={k}
                ref={(el) => {
                  dots.current[k] = el;
                }}
                type="button"
                data-on="0"
                data-side="right"
                data-cursor={label}
                tabIndex={-1}
                aria-label={label}
                // The cord and the dial can be held and pulled from here too, without the page scrolling
                onPointerDown={(e) => world.current?.grab(k, e.nativeEvent)}
                onClick={() => world.current?.act(k)}
                className={`group absolute top-0 left-0 -mt-[22px] -ml-[22px] flex size-11 items-center justify-center rounded-full opacity-0 transition-opacity duration-300 focus-visible:opacity-100 ${
                  k === "lamp" || k === "dial" ? "touch-none pointer-coarse:data-[on=1]:pointer-events-auto" : "touch-pan-y"
                } ${hint ? "data-[on=1]:pointer-events-auto data-[on=1]:opacity-100" : ""}`}
              >
                <span aria-hidden className="relative flex size-2.5">
                  <span className="absolute inset-0 animate-ping rounded-full bg-pure-white/80 [animation-duration:1.8s]" />
                  <span className="relative size-2.5 rounded-full bg-pure-white shadow-[0_0_0_3px_rgba(0,0,0,0.28)]" />
                </span>
                <span
                  aria-hidden
                  className="caption-1 absolute rounded-full bg-pure-white px-3 py-1 whitespace-nowrap text-pure-black shadow-[0_4px_16px_rgba(0,0,0,0.22)] group-data-[side=left]:right-9 group-data-[side=right]:left-9"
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
