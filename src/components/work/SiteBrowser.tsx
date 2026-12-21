"use client";

import { ArrowSquareOut, LockSimple, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "@/components/layout/SmoothScroll";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";

type Geo = { x: number; y: number; scale: number };

/** The open window's size: wide and nearly full height, centred in the viewport. */
const windowSize = () => {
  const w = Math.min(1120, window.innerWidth * 0.94);
  const h = Math.min(window.innerHeight * 0.88, 900);
  return { w, h };
};

/**
 * The case study cover, with a way into the real site. Pressing "Browse the
 * site" pushes the camera into the cover: the picture grows from where it sits
 * into a browser window, then the full page of the live site takes its place
 * and can be scrolled for real. The live site itself does not allow framing,
 * so the window shows a full page capture and links out to the real thing.
 */
export function SiteBrowser({
  page,
  domain,
  href,
  cover,
  children,
}: {
  page: StaticImageData;
  domain: string;
  href: string;
  /** The cover picture, shown in the window while it grows */
  cover: StaticImageData;
  children: ReactNode;
}) {
  const reduced = useReduced();
  const lenis = useLenis();
  const frame = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<Geo | null>(null);
  const [open, setOpen] = useState(false);
  const [arrived, setArrived] = useState(false);

  // Where the cover sits now, as a transform of the open window
  const measure = useCallback((): Geo => {
    const r = frame.current?.getBoundingClientRect();
    const { w } = windowSize();
    if (!r) return { x: 0, y: 0, scale: 0.6 };
    return {
      x: r.left + r.width / 2 - window.innerWidth / 2,
      y: r.top + r.height / 2 - window.innerHeight / 2,
      scale: r.width / w,
    };
  }, []);

  const show = () => {
    setFrom(measure());
    setArrived(false);
    setOpen(true);
  };
  const hide = useCallback(() => {
    setFrom(measure());
    setOpen(false);
  }, [measure]);

  // While open: hold the page still, close on Escape, and return focus after
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    closeBtn.current?.focus({ preventScroll: true });
    const t = trigger.current;
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      t?.focus({ preventScroll: true });
    };
  }, [open, lenis, hide]);

  // Once inside, glide a little way down the page, so it is clear it scrolls
  useEffect(() => {
    if (!arrived || reduced) return;
    const el = scroller.current;
    if (!el || el.scrollTop > 0) return;
    el.scrollTo({ top: Math.min(260, el.scrollHeight * 0.06), behavior: "smooth" });
  }, [arrived, reduced]);

  const size = typeof window === "undefined" ? { w: 1120, h: 800 } : windowSize();
  const g = from ?? { x: 0, y: 0, scale: 0.6 };
  const grown = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { x: g.x, y: g.y, scale: g.scale, borderRadius: 12 / g.scale },
        animate: { x: 0, y: 0, scale: 1, borderRadius: 20 },
        exit: { x: g.x, y: g.y, scale: g.scale, borderRadius: 12 / g.scale },
      };

  return (
    <div ref={frame} className="relative">
      {children}
      <button
        ref={trigger}
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        className="m-press button-sm absolute bottom-4 left-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-pure-black/70 px-4 text-pure-white backdrop-blur-md hover:bg-pure-black/85"
      >
        <span aria-hidden className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-pure-white/70 motion-reduce:animate-none" />
          <span className="relative size-2 rounded-full bg-pure-white" />
        </span>
        Browse the site
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="site"
                role="dialog"
                aria-modal="true"
                aria-label={`${domain}, full homepage`}
                className="fixed inset-0 z-[120] grid place-items-center"
                initial={{ backgroundColor: "rgba(0,0,0,0)" }}
                animate={{ backgroundColor: "rgba(0,0,0,0.82)" }}
                exit={{ backgroundColor: "rgba(0,0,0,0)" }}
                transition={{ duration: 0.5, ease }}
                onClick={(e) => e.target === e.currentTarget && hide()}
              >
                <motion.div
                  {...grown}
                  transition={{ duration: reduced ? 0.2 : 0.75, ease }}
                  onAnimationComplete={() => open && setArrived(true)}
                  className="relative flex flex-col overflow-hidden border border-surface-3 bg-surface-1 shadow-2xl will-change-transform"
                  style={{ width: size.w, height: size.h }}
                >
                  {/* Browser bar */}
                  <div className="flex shrink-0 items-center gap-3 border-b border-surface-3 px-3 py-2 sm:px-4">
                    <span aria-hidden className="hidden gap-1.5 sm:flex">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="size-3 rounded-full bg-surface-3" />
                      ))}
                    </span>
                    <span className="caption-2 flex min-w-0 flex-1 items-center gap-2 rounded-full bg-surface-2 px-3 py-1.5 text-muted">
                      <LockSimple size={12} aria-hidden />
                      <span className="truncate">{domain}</span>
                    </span>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="button-sm inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-fg hover:bg-surface-3"
                    >
                      <span className="hidden sm:inline">Open live site</span>
                      <ArrowSquareOut size={16} aria-hidden />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                    <button
                      ref={closeBtn}
                      type="button"
                      onClick={hide}
                      aria-label="Close"
                      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-3 hover:text-fg"
                    >
                      <X size={18} aria-hidden />
                    </button>
                  </div>

                  {/* The page, scrollable for real */}
                  <div ref={scroller} data-lenis-prevent className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white">
                    <Image src={page} alt={`The full ${domain} homepage, top to bottom`} sizes="1120px" className="block h-auto w-full" />
                  </div>

                  {/* The cover, filling the window while it grows, then giving way to the page */}
                  {!reduced && (
                    <motion.div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 0, transition: { duration: 0.35, delay: 0.5, ease } }}
                      exit={{ opacity: 1, transition: { duration: 0.2, ease } }}
                    >
                      <Image src={cover} alt="" fill sizes="1120px" className="object-cover" />
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
