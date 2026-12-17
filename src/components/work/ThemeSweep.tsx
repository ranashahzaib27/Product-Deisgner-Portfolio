"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";

type Theme = { src: StaticImageData; alt: string };

/**
 * The same screen in both themes, split by a handle you drag. Dark sits on the
 * left of the line, light on the right. A range input drives it, so arrow keys
 * and screen readers work too. Transform only: the dark layer slides inside a
 * clipping box while its picture slides the other way, so the picture stays put.
 */
export function ThemeSweep({ light, dark, caption }: { light: Theme; dark: Theme; caption: string }) {
  const [v, setV] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fromPointer = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    setV(Math.round(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))));
  };

  return (
    <figure>
      <div
        ref={frame}
        className="relative aspect-[16/10] cursor-ew-resize touch-pan-y overflow-hidden rounded-3xl bg-surface-1 select-none"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Image src={light.src} alt={light.alt} fill placeholder="blur" draggable={false} sizes="(min-width: 1152px) 880px, 100vw" className="object-cover" />
        <div className="absolute inset-0 overflow-hidden" style={{ transform: `translateX(${v - 100}%)` }}>
          <div className="absolute inset-0" style={{ transform: `translateX(${100 - v}%)` }}>
            <Image src={dark.src} alt={dark.alt} fill placeholder="blur" draggable={false} sizes="(min-width: 1152px) 880px, 100vw" className="object-cover" />
          </div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ transform: `translateX(${v}%)` }}>
          <div className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-pure-white" />
          <div className="absolute top-1/2 left-0 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-pure-white text-pure-black shadow-lg">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M6 4 1.5 9 6 14M12 4l4.5 5-4.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        <span aria-hidden className="caption-2 pointer-events-none absolute bottom-4 left-4 rounded-full bg-pure-black px-3 py-1 text-pure-white">
          Dark
        </span>
        <span aria-hidden className="caption-2 pointer-events-none absolute right-4 bottom-4 rounded-full bg-pure-white px-3 py-1 text-pure-black">
          Light
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={v}
          onChange={(e) => setV(Number(e.target.value))}
          aria-label="Compare dark and light themes"
          aria-valuetext={`${v}% dark`}
          className="peer absolute inset-0 size-full cursor-ew-resize opacity-0"
          onPointerDown={(e) => e.preventDefault()}
        />
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-3xl ring-2 ring-pure-white ring-inset opacity-0 peer-focus-visible:opacity-100" />
      </div>
      <figcaption className="caption-2 mt-3 text-muted">{caption}</figcaption>
    </figure>
  );
}
