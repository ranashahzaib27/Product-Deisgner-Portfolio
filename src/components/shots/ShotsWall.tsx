"use client";

import { ArrowLeft, ArrowRight, X } from "@phosphor-icons/react";
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type WheelEvent } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { useMediaQuery, useReduced } from "@/lib/hooks";
import { projectHref } from "@/lib/links";
import { ease, tLayout } from "@/lib/motion";
import { getAllShots, projects, type ProjectShot } from "@/lib/projects";

const shots = getAllShots();
const filters = [{ slug: "all", name: "All" }, ...projects.map((p) => ({ slug: p.slug, name: p.name }))];

const CARD = 340;
const GAP = 20;
const COLS = 6;
/** Every other column sits lower, so the wall reads as a scattered board, not a table. */
const STAGGER = 90;

type Placed = ProjectShot & { i: number; x: number; y: number; w: number; h: number };

/** Shortest column first, so the columns end at roughly the same height. */
function layout(items: ProjectShot[]) {
  // A short filter gets fewer columns, so the few shots sit together in the middle
  const cols = Math.min(COLS, Math.max(3, items.length));
  const heights: number[] = Array.from({ length: cols }, (_, c) => (c % 2 ? STAGGER : 0));
  const placed: Placed[] = items.map((it, i) => {
    const c = heights.indexOf(Math.min(...heights));
    const h = Math.round((CARD * it.shot.src.height) / it.shot.src.width);
    const p = { ...it, i, x: c * (CARD + GAP), y: heights[c], w: CARD, h };
    heights[c] += h + GAP;
    return p;
  });
  return { placed, width: cols * (CARD + GAP) - GAP, height: Math.max(...heights) - GAP };
}

export function ShotsWall() {
  const reduced = useReduced();
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const visible = useMemo(() => shots.filter((s) => filter === "all" || s.project.slug === filter), [filter]);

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

      {wide && !reduced ? (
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

/** Desktop: a board larger than the screen. Drag it, or scroll and swipe with the trackpad. */
function Wall({ items, onOpen }: { items: ProjectShot[]; onOpen: (i: number) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const { placed, width, height } = useMemo(() => layout(items), [items]);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [bounds, setBounds] = useState({ left: 0, right: 0, top: 0, bottom: 0 });
  const moved = useRef(0);

  // Start centred horizontally, and keep the board inside the stage on resize
  useLayoutEffect(() => {
    const measure = () => {
      const el = stage.current;
      if (!el) return;
      const b = { left: Math.min(0, el.clientWidth - width - 96), right: 96, top: Math.min(0, el.clientHeight - height - 96), bottom: 48 };
      setBounds(b);
      x.set((el.clientWidth - width) / 2);
      y.set(48);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [width, height, x, y]);

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  const onWheel = (e: WheelEvent) => {
    x.set(clamp(x.get() - e.deltaX, bounds.left, bounds.right));
    y.set(clamp(y.get() - e.deltaY, bounds.top, bounds.bottom));
  };

  // Keyboard users tab through the shots; bring each one into view as it takes focus
  const reveal = (p: Placed) => {
    const el = stage.current;
    if (!el) return;
    const tx = clamp(el.clientWidth / 2 - (p.x + p.w / 2), bounds.left, bounds.right);
    const ty = clamp(el.clientHeight / 2 - (p.y + p.h / 2), bounds.top, bounds.bottom);
    animate(x, tx, { duration: 0.5, ease });
    animate(y, ty, { duration: 0.5, ease });
  };

  return (
    <div
      ref={stage}
      data-lenis-prevent
      data-cursor="Drag"
      onWheel={onWheel}
      className="relative mt-8 h-[78dvh] cursor-grab touch-none overflow-hidden overscroll-contain active:cursor-grabbing [mask-image:linear-gradient(to_bottom,transparent,black_6%,black_90%,transparent)]"
    >
      <motion.ul
        className="absolute top-0 left-0"
        style={{ x, y, width, height }}
        drag
        dragConstraints={bounds}
        dragElastic={0.08}
        dragTransition={{ power: 0.25, timeConstant: 260 }}
        onPointerDown={() => (moved.current = 0)}
        onDrag={(_, info) => (moved.current += Math.abs(info.delta.x) + Math.abs(info.delta.y))}
      >
        {placed.map((p) => (
          <motion.li
            key={p.shot.src.src}
            className="absolute"
            style={{ left: p.x, top: p.y, width: p.w, height: p.h }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease, delay: Math.min(p.i * 0.02, 0.4) }}
          >
            <ShotButton
              item={p}
              sizes={`${CARD}px`}
              onFocus={() => reveal(p)}
              onClick={() => {
                if (moved.current > 6) return; // a drag, not a click
                onOpen(p.i);
              }}
            />
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}

/** Phones, tablets and reduced motion: a plain two column board that scrolls with the page. */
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
}: {
  item: ProjectShot;
  sizes: string;
  onClick: () => void;
  onFocus?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onFocus={onFocus}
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
