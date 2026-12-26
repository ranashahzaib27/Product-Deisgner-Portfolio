"use client";

import { ArrowLeft, ArrowRight, X } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { FitImage } from "@/components/ui/FitImage";
import { useDialog } from "@/lib/dialog";
import { projectHref } from "@/lib/links";
import { cardOf, getMedia, projects } from "@/lib/projects";

/** Eight stops, one per project, in the order of the Work page. Three real screens each. */
const stops = projects.map((p) => ({ project: p, card: cardOf(p), slides: getMedia(p, 3) }));

/** The way in: three screens and one button. */
export function QuickTour() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);
  return (
    <section id="quick-tour" aria-labelledby={`${id}-title`} className="mx-auto max-w-6xl px-6 pb-24">
      <div className="grid gap-6 rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:p-8 md:grid-cols-2 md:items-center md:gap-10">
        <div>
          <h2 id={`${id}-title`} className="heading-6 sm:heading-5">
            Short on time?
          </h2>
          <p className="body-3 mt-2 max-w-[440px] text-muted">
            See all eight projects in one place, three screens each. Stop at the one you want to read.
          </p>
          <button
            type="button"
            onClick={(e) => {
              // Safari doesn't focus a button on click, and the dialog hands focus back to whatever had it
              e.currentTarget.focus();
              setOpen(true);
            }}
            aria-haspopup="dialog"
            className="button-md m-press group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-black"
          >
            Take the quick tour
            <ArrowChip tone="dark" />
          </button>
        </div>
        <div aria-hidden className="grid grid-cols-3 gap-2">
          {stops.slice(0, 6).map((s) => (
            <div key={s.project.slug} className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image src={s.project.cover.src} alt="" fill sizes="180px" placeholder="blur" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
      {open && <TourDialog onClose={close} />}
    </section>
  );
}

/* ------------------------------------------------------------------ */

function TourDialog({ onClose }: { onClose: () => void }) {
  const [at, setAt] = useState(0);
  const [shot, setShot] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const id = useId();
  useDialog(true, onClose, panel);

  const go = useCallback((n: number) => {
    if (n < 0 || n >= stops.length) return;
    setAt(n);
    setShot(0);
    if (body.current) body.current.scrollTop = 0;
  }, []);

  useEffect(() => {
    panel.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(at + 1);
      else if (e.key === "ArrowLeft") go(at - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [at, go]);

  // A sideways swipe moves between projects. An up or down one still scrolls.
  const onTouchEnd = (e: TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at + (dx < 0 ? 1 : -1));
  };

  const { project: p, card, slides } = stops[at];
  const main = slides[shot].shot;
  const lastStop = at === stops.length - 1;

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex flex-col bg-bg text-fg focus-visible:outline-none"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-3 sm:px-6">
        <p id={`${id}-title`} className="title-3">
          Quick tour
          <span className="caption-2 ml-3 text-muted tabular-nums" aria-live="polite">
            <span className="sr-only">{p.name}, project </span>
            {at + 1} of {stops.length}
          </span>
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the quick tour"
          className="inline-flex size-11 items-center justify-center rounded-full border border-surface-3 hover:bg-surface-3"
        >
          <X size={20} aria-hidden />
        </button>
      </div>

      <div
        ref={body}
        className="min-h-0 flex-1 overflow-y-auto"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
      >
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-4 sm:px-6 lg:min-h-full lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:gap-10">
          <div>
            <div className="relative aspect-[4/3] max-h-[56svh] w-full overflow-hidden rounded-2xl bg-surface-1 sm:aspect-[16/10] lg:max-h-[64svh]">
              <FitImage key={main.src.src} src={main.src} alt={main.alt} focus={main.focus} sizes="(min-width: 1024px) 760px, 100vw" />
            </div>
            <div role="group" aria-label={`Screens from ${p.name}`} className="mt-2 grid grid-cols-3 gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.shot.src.src}
                  type="button"
                  aria-pressed={i === shot}
                  aria-label={`Screen ${i + 1} of ${slides.length}`}
                  onClick={() => setShot(i)}
                  className={`relative h-14 overflow-hidden rounded-xl border-2 sm:h-20 ${i === shot ? "border-white" : "border-transparent"}`}
                >
                  <Image src={s.shot.src} alt="" fill sizes="240px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="body-6 text-muted">
              {p.name}, {p.years}
            </p>
            <h2 className="heading-5 sm:heading-4 mt-2">{card.title}</h2>
            <p className="body-3 mt-3 text-muted">{card.body}</p>
            <Link href={projectHref(p.slug)} onClick={onClose} className="group title-3 mt-4 inline-flex min-h-11 items-center gap-2">
              Read the case study
              <ArrowChip />
            </Link>
          </div>
        </div>
      </div>

      <nav aria-label="Tour stops" className="border-t border-surface-3">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => go(at - 1)}
            aria-disabled={at === 0}
            aria-label="Previous project"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-surface-3 hover:bg-surface-3 aria-disabled:opacity-40"
          >
            <ArrowLeft size={18} aria-hidden />
          </button>
          <ol className="flex min-w-0 flex-1 gap-1">
            {stops.map((s, i) => (
              <li key={s.project.slug} className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === at ? "step" : undefined}
                  aria-label={s.project.name}
                  className="flex h-11 w-full items-center"
                >
                  <span className={`block w-full rounded-full ${i === at ? "h-2 bg-white" : i < at ? "h-1 bg-muted" : "h-1 bg-surface-3"}`} />
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => (lastStop ? onClose() : go(at + 1))}
            className="button-sm inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-black"
          >
            {lastStop ? "Done" : "Next"}
            {!lastStop && <ArrowRight size={16} aria-hidden />}
          </button>
        </div>
      </nav>
    </div>,
    document.body,
  );
}
