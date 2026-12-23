"use client";

import { ArrowLeft, ArrowRight, Pause, Play, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useAnimationFrame } from "framer-motion";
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
const filters = [{ slug: "all", name: "Show all" }, ...projects.map((p) => ({ slug: p.slug, name: p.name }))];


export function ShotsWall() {
  const reduced = useReduced();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const [still, setStill] = useState(false);
  const visible = useMemo(() => shots.filter((s) => filter === "all" || (s.project.parent ?? s.project.slug) === filter), [filter]);

  return (
    <>
      {!reduced ? (
        <Wall key={filter} items={visible} onOpen={setOpen} still={still} />
      ) : (
        <Grid items={visible} onOpen={setOpen} />
      )}

      <div className="mx-auto flex max-w-6xl flex-col items-center px-6">
        {!reduced && (
          <button
            type="button"
            onClick={() => setStill((v) => !v)}
            aria-pressed={still}
            className="button-sm m-press mt-6 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-muted hover:text-fg"
          >
            {still ? <Play size={14} weight="fill" aria-hidden /> : <Pause size={14} weight="fill" aria-hidden />}
            {still ? "Play gallery" : "Pause gallery"}
          </button>
        )}
        <div
          role="group"
          aria-label="Filter shots by project"
          className="mt-4 flex flex-wrap justify-center gap-1 rounded-3xl border border-surface-3 bg-surface-1 p-1 sm:inline-flex sm:rounded-full"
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

      <AnimatePresence>
        {open !== null && visible[open] && (
          <Lightbox items={visible} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * Card size and spacing for the stage width, after the reference: four cards fill a desktop row with about
 * 62 px between cards and 45 px between rows at 1896 px, scaled with the width. Three on tablets, two on phones.
 * All cards share one 16:10 frame.
 */
function sizing(w: number) {
  const perRow = w < 640 ? 2 : w < 1024 ? 3 : 4;
  const gapX = w < 640 ? 16 : Math.round(w * 0.033);
  const gapY = w < 640 ? 14 : Math.round(w * 0.024);
  return { card: Math.round((w - gapX * (perRow - 1)) / perRow), gapX, gapY };
}

type Tile = ProjectShot & { k: number; i: number; c: number; x: number; y: number; copy: boolean };

/**
 * Lays the shots out in rows that repeat in every direction, like the reference wall. The grid is at least
 * one card wider and taller than the stage on every side, so it wraps without a gap. Every shot appears at
 * least once; later cells repeat earlier shots and are hidden from assistive tech.
 */
function tile(items: ProjectShot[], w: number, h: number) {
  const { card, gapX, gapY } = sizing(w);
  const ch = Math.round(card / RATIO);
  const sx = card + gapX;
  const sy = ch + gapY;
  const rows = Math.max(3, Math.ceil(h / sy) + 2);
  const cols = Math.max(Math.ceil(w / sx) + 2, Math.ceil(items.length / rows));
  const tiles: Tile[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      // Rows line up in columns. Each row starts a few shots on, so the same shot never sits right below itself
      const i = (k + r * 3) % items.length;
      tiles.push({ ...items[i], k, i, c, x: c * sx, y: r * sy, copy: k >= items.length });
    }
  }
  return { card, ch, sx, sy, width: cols * sx, height: rows * sy, tiles };
}

const mod = (a: number, n: number) => ((a % n) + n) % n;
const RATIO = 1.6;
const DRIFT = 0.000034; // share of the stage width per ms: about 64 px a second at 1896 px, as in the reference, while nobody is touching the wall
const FOLLOW = 0.06; // share of the remaining distance covered per frame at 60 fps: eased wheel and flicks
const SWAY = 40; // px a column can run ahead of or behind the wall as it moves up and down; half that on phones
/** Neighbouring columns move at slightly different speeds, and never drift more than SWAY apart from the wall. */
const sway = (c: number, y: number, w: number) => {
  const a = w < 640 ? SWAY / 2 : SWAY;
  return a * [0, 1, -0.6, 0.6][c % 4] * Math.sin(y / (a * 10));
};
const GLIDE = 320; // ms of momentum carried after a flick

/**
 * An endless wall, after the reference: rows drift slowly sideways; the wheel, trackpad and drag move a
 * target that the wall eases towards, so every move glides to a stop. Cards grow and turn a little towards
 * the edges, as if the wall were curved. Only transform is animated.
 */
function Wall({ items, onOpen, still }: { items: ProjectShot[]; onOpen: (i: number) => void; still: boolean }) {
  const stillRef = useRef(still);
  useEffect(() => {
    stillRef.current = still;
  }, [still]);
  const stage = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLLIElement | null)[]>([]);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const board = useMemo(() => (size ? tile(items, size.w, size.h) : null), [items, size]);
  const [dragging, setDragging] = useState(false);
  const moved = useRef(false);
  const hover = useRef(false);
  const focused = useRef(false);
  const m = useRef({ x: 0, y: 0, tx: 0, ty: 0, drift: 1, last: NaN });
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

  // Wheel and trackpad move the target in both directions. Native listener so the page does not scroll as well.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 32 : 1;
      const s = m.current;
      if (e.shiftKey && !e.deltaX) s.tx -= e.deltaY * k;
      else {
        s.tx -= e.deltaX * k;
        s.ty -= e.deltaY * k;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Places every card for the current position: wrap it, then curve it by its distance from the centre
  const paint = useCallback(() => {
    if (!board || !size) return;
    const s = m.current;
    const hw = size.w / 2;
    const hh = size.h / 2;
    for (const t of board.tiles) {
      const el = cells.current[t.k];
      if (!el) continue;
      const left = mod(t.x + s.x + board.sx, board.width) - board.sx;
      const top = mod(t.y + s.y + sway(t.c, s.y, size.w) + board.sy, board.height) - board.sy;
      const nx = Math.max(-1.4, Math.min(1.4, (left + board.card / 2 - hw) / hw));
      const ny = Math.max(-1.4, Math.min(1.4, (top + board.ch / 2 - hh) / hh));
      const scale = 1 + 0.08 * (nx * nx + ny * ny * 0.5);
      el.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0) rotateY(${(nx * 9).toFixed(2)}deg) rotateX(${(-ny * 5).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    }
  }, [board, size]);

  useLayoutEffect(paint, [paint]);

  useAnimationFrame((time) => {
    const s = m.current;
    const dt = Number.isNaN(s.last) ? 16.7 : Math.min(time - s.last, 50);
    s.last = time;
    if (document.hidden) return;
    // The drift eases in and out instead of stopping dead when the pointer arrives
    const calm = !stillRef.current && !hover.current && !focused.current && !pan.current?.on;
    s.drift += ((calm ? 1 : 0) - s.drift) * (1 - Math.pow(0.94, dt / 16.7));
    s.tx -= s.drift * DRIFT * (size?.w ?? 0) * dt;
    const f = pan.current?.on ? 0.4 : FOLLOW;
    const k = 1 - Math.pow(1 - f, dt / 16.7);
    const dx = s.tx - s.x;
    const dy = s.ty - s.y;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
    s.x += dx * k;
    s.y += dy * k;
    paint();
  });

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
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
    m.current.tx += dx;
    m.current.ty += dy;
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
    // A flick carries on: push the target ahead and let the wall ease after it
    if (e.timeStamp - p.lt > 80) return;
    m.current.tx += p.vx * GLIDE;
    m.current.ty += p.vy * GLIDE;
  };

  // Keyboard users tab through the shots once each; bring the focused shot to the middle of the stage
  const reveal = (t: Tile) => {
    if (!board || !size) return;
    if (stage.current) stage.current.scrollLeft = stage.current.scrollTop = 0;
    const s = m.current;
    const left = mod(t.x + s.tx + board.sx, board.width) - board.sx;
    const top = mod(t.y + s.ty + sway(t.c, s.ty, size.w) + board.sy, board.height) - board.sy;
    s.tx += size.w / 2 - (left + board.card / 2);
    s.ty += size.h / 2 - (top + board.ch / 2);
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
      className={`relative mt-11 h-[72dvh] bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1.5px)] [background-size:22px_22px] touch-none overflow-hidden overscroll-contain select-none [perspective:1400px] lg:h-[78dvh] [mask-image:linear-gradient(to_bottom,transparent,black_4%,black_90%,transparent)] ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {board && (
        <motion.ul
          className="absolute inset-0 [transform-style:preserve-3d]"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease }}
        >
          {board.tiles.map((t) => (
            <li
              key={t.k}
              ref={(el) => {
                cells.current[t.k] = el;
              }}
              aria-hidden={t.copy || undefined}
              className="absolute top-0 left-0 will-change-transform"
              style={{ width: board.card, height: board.ch }}
            >
              <ShotButton
                item={t}
                sizes={`${Math.round(board.card * 1.2)}px`}
                onFocus={() => reveal(t)}
                onClick={() => !moved.current && onOpen(t.i)}
                tabIndex={t.copy ? -1 : undefined}
                cover
              />
            </li>
          ))}
        </motion.ul>
      )}
    </div>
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
  cover,
}: {
  item: ProjectShot;
  sizes: string;
  onClick: () => void;
  onFocus?: () => void;
  tabIndex?: number;
  /** Fill a fixed frame from the top of the shot, as on the wall */
  cover?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onFocus={onFocus}
      tabIndex={tabIndex}
      aria-label={`Open shot from ${item.project.name}: ${item.shot.alt}`}
      className={`group relative block size-full overflow-hidden border border-surface-3 bg-surface-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 ${cover ? "rounded-xl shadow-[0_20px_40px_-20px_rgba(0,0,0,0.55)]" : "rounded-2xl shadow-[0_18px_40px_-24px_rgba(0,0,0,0.6)]"}`}
    >
      <Image
        src={item.shot.src}
        alt=""
        sizes={sizes}
        placeholder="blur"
        draggable={false}
        className={`pointer-events-none size-full object-cover ${cover ? "object-top" : ""} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]`}
      />
      <span data-glass className="caption-4 absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-pure-black/70 px-2 py-1 text-pure-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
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
        <button type="button" onClick={(e) => (e.stopPropagation(), go(-1))} aria-label="Previous design" className={`${nav} absolute left-4 hidden sm:inline-flex`}>
          <ArrowLeft size={20} aria-hidden />
        </button>
        <button type="button" onClick={(e) => (e.stopPropagation(), go(1))} aria-label="Next design" className={`${nav} absolute right-4 hidden sm:inline-flex`}>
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
          <button type="button" onClick={() => go(-1)} aria-label="Previous design" className={`${nav} sm:hidden`}>
            <ArrowLeft size={20} aria-hidden />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next design" className={`${nav} sm:hidden`}>
            <ArrowRight size={20} aria-hidden />
          </button>
          <Link
            href={projectHref(item.project.slug)}
            className="button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full bg-pure-white px-4 text-pure-black"
          >
            Read the case study
            <ArrowChip tone="dark" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
