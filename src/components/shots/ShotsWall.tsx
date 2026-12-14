"use client";

import { ArrowLeft, ArrowRight, X } from "@phosphor-icons/react";
import { AnimatePresence, animate, motion, useAnimationFrame, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { useReduced } from "@/lib/hooks";
import { projectHref } from "@/lib/links";
import { ease, tLayout } from "@/lib/motion";
import { getAllShots, projects, type ProjectShot } from "@/lib/projects";

const shots = getAllShots();
const filters = [{ slug: "all", name: "All" }, ...projects.map((p) => ({ slug: p.slug, name: p.name }))];

const CARD = 340;
const GAP = 20;
/** Every other column starts lower, so the wall reads as a scattered board, not a table. */
const STAGGER = 90;

export function ShotsWall() {
  const reduced = useReduced();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const visible = useMemo(() => shots.filter((s) => filter === "all" || (s.project.parent ?? s.project.slug) === filter), [filter]);

  return (
    <>
      <div className="mx-auto max-w-6xl px-6">
        <div
          role="group"
          aria-label="Filter shots by project"
          className="mt-10 flex flex-wrap gap-1 rounded-3xl border border-surface-3 bg-surface-1 p-1 sm:inline-flex sm:rounded-full"
        >
          {filters.map((f) => {
            const on = f.slug === filter;
            return (
              <button
                key={f.slug}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.slug)}
                className={`title-4 relative inline-flex min-h-11 items-center rounded-full px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  on ? "text-black" : "text-muted hover:text-fg"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="shots-filter"
                    className="absolute inset-0 rounded-full bg-white"
                    transition={reduced ? { duration: 0 } : tLayout}
                  />
                )}
                <span className="relative">{f.name}</span>
              </button>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          Showing {visible.length} shots
        </p>
      </div>

      {!reduced ? (
        <Wall key={filter} items={visible} onOpen={setOpen} />
      ) : (
        <Grid items={visible} onOpen={setOpen} />
      )}

      <AnimatePresence>
        {open !== null && visible[open] && (
          <Lightbox items={visible} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

/** Card width and gap for the stage width: two columns and a bit on phones, bigger cards on desktop. */
function sizing(w: number) {
  if (w < 640) return { card: 170, gap: 12 };
  if (w < 1024) return { card: 260, gap: 16 };
  return { card: CARD, gap: GAP };
}

type Tile = ProjectShot & { k: number; i: number; x: number; y: number; w: number; h: number; period: number; copy: boolean };

/**
 * Lays the shots out as a tile that repeats in every direction. Each column is filled until it is taller
 * than the stage plus one card, so it can wrap on itself without a gap showing; the columns together are
 * wider than the stage plus one card, so they can wrap sideways too. Every shot appears at least once.
 */
function tile(items: ProjectShot[], w: number, h: number) {
  const { card, gap } = sizing(w);
  const step = card + gap;
  const cols = Math.max(3, Math.ceil(w / step) + 2);
  const sized = items.map((it) => Math.round((card * it.shot.src.height) / it.shot.src.width));
  const pad = Math.max(...sized) + gap;
  const heights: number[] = Array.from({ length: cols }, (_, c) => (c % 2 ? STAGGER : 0));
  const start = [...heights];
  const tiles: Omit<Tile, "period">[] = [];
  const need = h + pad;
  for (let k = 0; k < items.length || heights.some((v, c) => v - start[c] < need); k++) {
    const i = k % items.length;
    const c = heights.indexOf(Math.min(...heights));
    tiles.push({ ...items[i], k, i, x: c * step, y: heights[c], w: card, h: sized[i], copy: k >= items.length });
    heights[c] += sized[i] + gap;
  }
  // Each column wraps on its own period, so columns of different heights still repeat seamlessly
  const period = heights.map((v, c) => v - start[c]);
  return {
    card,
    step,
    pad,
    width: cols * step,
    tiles: tiles.map((t) => ({ ...t, period: period[t.x / step] })) as Tile[],
  };
}

const mod = (a: number, n: number) => ((a % n) + n) % n;
const DRIFT = 0.02; // px per ms, a slow upward drift while nobody is touching the wall

/** An endless wall: drag it, flick it, scroll it with a wheel or trackpad. It wraps in every direction. */
function Wall({ items, onOpen }: { items: ProjectShot[]; onOpen: (i: number) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const board = useMemo(() => (size ? tile(items, size.w, size.h) : null), [items, size]);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const moved = useRef(false);
  const hover = useRef(false);
  const focused = useRef(false);
  const busy = useRef(false);
  const pan = useRef<{ id: number; sx: number; sy: number; lx: number; ly: number; lt: number; vx: number; vy: number; on: boolean } | null>(null);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setSize((s) => (s && s.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Wheel and trackpad pan the wall in both directions. Native listener so the page does not scroll as well.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      x.stop();
      y.stop();
      const k = e.deltaMode === 1 ? 32 : 1;
      if (e.shiftKey && !e.deltaX) x.set(x.get() - e.deltaY * k);
      else {
        x.set(x.get() - e.deltaX * k);
        y.set(y.get() - e.deltaY * k);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [x, y]);

  useAnimationFrame((_, delta) => {
    if (hover.current || focused.current || busy.current || pan.current?.on || document.hidden) return;
    y.set(y.get() - Math.min(delta, 50) * DRIFT);
  });

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    x.stop();
    y.stop();
    busy.current = false;
    moved.current = false;
    pan.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: e.timeStamp, vx: 0, vy: 0, on: false };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const p = pan.current;
    if (!p || p.id !== e.pointerId) return;
    // Only take over once the pointer really moves, so a plain tap still reaches the shot under it
    if (!p.on && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 6) {
      p.on = true;
      moved.current = true;
      stage.current?.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    if (!p.on) return;
    const dx = e.clientX - p.lx;
    const dy = e.clientY - p.ly;
    const dt = Math.max(1, e.timeStamp - p.lt);
    x.set(x.get() + dx);
    y.set(y.get() + dy);
    p.vx = p.vx * 0.6 + (dx / dt) * 0.4;
    p.vy = p.vy * 0.6 + (dy / dt) * 0.4;
    p.lx = e.clientX;
    p.ly = e.clientY;
    p.lt = e.timeStamp;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const p = pan.current;
    if (!p || p.id !== e.pointerId) return;
    pan.current = null;
    if (!p.on) return;
    setDragging(false);
    // A flick keeps going and eases to a stop
    const still = e.timeStamp - p.lt > 80;
    const vx = still ? 0 : p.vx;
    const vy = still ? 0 : p.vy;
    if (Math.hypot(vx, vy) < 0.05) return;
    busy.current = true;
    const opts = { duration: 0.9, ease };
    animate(x, x.get() + vx * 350, opts);
    animate(y, y.get() + vy * 350, { ...opts, onComplete: () => (busy.current = false) });
  };

  // Keyboard users tab through the shots once each; bring the focused shot to the middle of the stage
  const reveal = (t: Tile) => {
    if (!board || !size) return;
    if (stage.current) stage.current.scrollLeft = stage.current.scrollTop = 0;
    const left = mod(t.x + x.get() + board.step, board.width) - board.step;
    const top = mod(t.y + y.get() + board.pad, t.period) - board.pad;
    busy.current = true;
    animate(x, x.get() + size.w / 2 - (left + t.w / 2), { duration: 0.5, ease });
    animate(y, y.get() + size.h / 2 - (top + t.h / 2), { duration: 0.5, ease, onComplete: () => (busy.current = false) });
  };

  return (
    <div
      ref={stage}
      data-lenis-prevent
      data-cursor="Drag"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerEnter={(e) => e.pointerType === "mouse" && (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
      onFocus={() => (focused.current = true)}
      // Focus would scroll the clipped stage itself; the wall moves by transform only, so keep it at zero
      onScroll={(e) => {
        e.currentTarget.scrollLeft = 0;
        e.currentTarget.scrollTop = 0;
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && (focused.current = false)}
      className={`relative mt-8 h-[70dvh] touch-none overflow-hidden overscroll-contain select-none lg:h-[78dvh] [mask-image:linear-gradient(to_bottom,transparent,black_6%,black_92%,transparent)] ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {board && (
        <motion.ul
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease }}
        >
          {board.tiles.map((t) => (
            <WallTile
              key={t.k}
              t={t}
              x={x}
              y={y}
              step={board.step}
              width={board.width}
              pad={board.pad}
              sizes={`${board.card}px`}
              onFocus={() => reveal(t)}
              onClick={() => !moved.current && onOpen(t.i)}
            />
          ))}
        </motion.ul>
      )}
    </div>
  );
}

function WallTile({
  t,
  x,
  y,
  step,
  width,
  pad,
  sizes,
  onFocus,
  onClick,
}: {
  t: Tile;
  x: MotionValue<number>;
  y: MotionValue<number>;
  step: number;
  width: number;
  pad: number;
  sizes: string;
  onFocus: () => void;
  onClick: () => void;
}) {
  const tx = useTransform(x, (v) => mod(t.x + v + step, width) - step);
  const ty = useTransform(y, (v) => mod(t.y + v + pad, t.period) - pad);
  return (
    <motion.li
      aria-hidden={t.copy || undefined}
      className="absolute top-0 left-0"
      style={{ x: tx, y: ty, width: t.w, height: t.h }}
    >
      <ShotButton item={t} sizes={sizes} onFocus={onFocus} onClick={onClick} tabIndex={t.copy ? -1 : undefined} />
    </motion.li>
  );
}

/** Reduced motion: a plain board that scrolls with the page. */
function Grid({ items, onOpen }: { items: ProjectShot[]; onOpen: (i: number) => void }) {
  return (
    <ul className="mx-auto mt-8 max-w-6xl columns-2 gap-3 px-6 sm:columns-3">
      {items.map((it, i) => (
        <li key={it.shot.src.src} className="mb-3 break-inside-avoid">
          <ShotButton item={it} sizes="(min-width: 640px) 33vw, 50vw" onClick={() => onOpen(i)} />
        </li>
      ))}
    </ul>
  );
}

function ShotButton({
  item,
  sizes,
  onClick,
  onFocus,
  tabIndex,
}: {
  item: ProjectShot;
  sizes: string;
  onClick: () => void;
  onFocus?: () => void;
  tabIndex?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onFocus={onFocus}
      tabIndex={tabIndex}
      aria-label={`Open shot from ${item.project.name}: ${item.shot.alt}`}
      className="group relative block size-full overflow-hidden rounded-2xl border border-surface-3 bg-surface-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
    >
      <Image
        src={item.shot.src}
        alt=""
        sizes={sizes}
        placeholder="blur"
        draggable={false}
        className="pointer-events-none size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
      />
      <span className="caption-4 absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-pure-black/70 px-2 py-1 text-pure-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: item.project.color }} />
        {item.project.name}
      </span>
    </button>
  );
}

function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: ProjectShot[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const lenis = useLenis();
  const reduced = useReduced();
  const closeRef = useRef<HTMLButtonElement>(null);
  const item = items[index];
  const go = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    lenis?.stop();
    return () => {
      lenis?.start();
      back?.focus({ preventScroll: true });
    };
  }, [lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const nav =
    "inline-flex size-11 items-center justify-center rounded-full bg-pure-white/10 text-pure-white transition-colors duration-300 hover:bg-pure-white/20";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.project.name} shot ${index + 1} of ${items.length}`}
      className="theme-dark fixed inset-0 z-[120] flex flex-col bg-pure-black/95 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2, ease } }}
      transition={{ duration: 0.3, ease }}
    >
      <div className="flex items-center justify-between gap-4 p-4">
        <p className="caption-2 tabular-nums text-muted">
          {index + 1} / {items.length}
        </p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className={nav}>
          <X size={20} aria-hidden />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={onClose}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.shot.src.src}
            className="relative h-full w-full"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease }}
          >
            <Image
              src={item.shot.src}
              alt={item.shot.alt}
              fill
              sizes="90vw"
              placeholder="blur"
              className="object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        </AnimatePresence>
        <button type="button" onClick={(e) => (e.stopPropagation(), go(-1))} aria-label="Previous shot" className={`${nav} absolute left-4 hidden sm:inline-flex`}>
          <ArrowLeft size={20} aria-hidden />
        </button>
        <button type="button" onClick={(e) => (e.stopPropagation(), go(1))} aria-label="Next shot" className={`${nav} absolute right-4 hidden sm:inline-flex`}>
          <ArrowRight size={20} aria-hidden />
        </button>
      </div>

      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="max-w-[680px]">
          <p className="title-3 flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: item.project.color }} />
            {item.project.name}
            <span className="caption-2 text-muted">{item.project.sector}</span>
          </p>
          <p className="body-5 mt-1 text-muted">{item.shot.alt}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Previous shot" className={`${nav} sm:hidden`}>
            <ArrowLeft size={20} aria-hidden />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next shot" className={`${nav} sm:hidden`}>
            <ArrowRight size={20} aria-hidden />
          </button>
          <Link
            href={projectHref(item.project.slug)}
            className="button-md group inline-flex min-h-11 items-center gap-2 rounded-full bg-pure-white px-4 text-pure-black"
          >
            Read the case study
            <ArrowChip tone="dark" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
