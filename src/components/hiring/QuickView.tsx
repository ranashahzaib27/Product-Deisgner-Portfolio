"use client";

import {
  ArrowRight,
  FileArrowDown,
  IdentificationBadge,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import smile from "@/assets/images/faces/smile.webp";
import { useDialog } from "@/lib/dialog";
import { useReduced, useScrolledPast } from "@/lib/hooks";
import { useIntroDone } from "@/lib/intro";
import { projectHref, resumeHref } from "@/lib/links";
import { dur, ease } from "@/lib/motion";
import { cardOf, featured } from "@/lib/projects";
import { experience, quickView, site } from "@/lib/site";
import { ProjectBadge } from "@/components/ui/ProjectBadge";

type Ctx = { open: () => void };
const QuickViewContext = createContext<Ctx>({ open: () => {} });
export const useQuickView = () => useContext(QuickViewContext).open;

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <QuickViewContext.Provider value={{ open }}>
      {children}
      <QuickViewButton hidden={isOpen} onOpen={open} />
      <QuickViewPanel open={isOpen} onClose={close} />
    </QuickViewContext.Provider>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Floating entry point. It arrives after the hero has settled so it never
 * competes with the card deck, and steps aside while the footer is visible.
 */
function QuickViewButton({ hidden, onOpen }: { hidden: boolean; onOpen: () => void }) {
  const reduced = useReduced();
  const introDone = useIntroDone();
  const [ready, setReady] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    if (!introDone) return;
    const t = setTimeout(() => setReady(true), 1400);
    const footer = document.getElementById("site-footer");
    let io: IntersectionObserver | undefined;
    if (footer) {
      io = new IntersectionObserver(([e]) => setFooterVisible(e.isIntersecting));
      io.observe(footer);
    }
    return () => {
      clearTimeout(t);
      io?.disconnect();
    };
  }, [introDone]);

  // Labelled at the top of the page; a small round button once the content starts, so it covers nothing
  const compact = useScrolledPast(600);
  const show = ready && !hidden && !footerVisible;

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-label={quickView.title}
          data-glass className={`button-sm fixed right-3 bottom-3 z-40 inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 bg-surface-1/90 text-fg ${compact ? "p-1.5" : "p-1.5 sm:py-2 sm:pr-4 sm:pl-2"} shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 sm:right-6 sm:bottom-6`}
          initial={{ opacity: 0, y: reduced ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : 12, transition: { duration: 0.2, ease } }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.5, ease }}
        >
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-white text-black">
            <IdentificationBadge size={18} weight="fill" aria-hidden />
          </span>
          <span className={compact ? "sr-only" : "hidden sm:inline"}>{quickView.title}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};

function QuickViewPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const titleId = useId();
  useDialog(open, onClose, panel);

  // Move focus into the panel once it opens
  useEffect(() => {
    if (open) requestAnimationFrame(() => panel.current?.focus());
  }, [open]);

  const item: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : 16 },
    show: { opacity: 1, y: 0, transition: { duration: dur.reveal * 0.7, ease } },
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90]">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: dur.hover, ease }}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            data-lenis-prevent
            className="absolute inset-y-3 right-3 flex w-[calc(100%-24px)] max-w-md flex-col overflow-y-auto rounded-3xl border border-surface-3 bg-surface-1 p-6 focus-visible:outline-none sm:p-8"
            initial={{ opacity: 0, x: reduced ? 0 : 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduced ? 0 : 24, transition: { duration: 0.25, ease } }}
            transition={{ duration: dur.modal, ease }}
          >
            <motion.div variants={list} initial="hidden" animate="show" className="flex flex-1 flex-col">
              {/* Header */}
              <motion.div variants={item} className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-surface-3">
                    <Image src={smile} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <div>
                    <h2 id={titleId} className="heading-6">
                      {site.fullName}
                    </h2>
                    <p className="body-6 text-muted">{site.role}</p>
                    <p className="caption-2 mt-1.5 inline-flex items-center gap-1.5 text-fg">
                      <span aria-hidden className="size-2 rounded-full bg-[#34C759]" />
                      Open to remote roles
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close quick view"
                  className="-mt-2 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 hover:text-fg"
                >
                  <X size={20} aria-hidden />
                </button>
              </motion.div>

              {/* The short version */}
              <motion.section variants={item} className="mt-6" aria-labelledby={`${titleId}-overview`}>
                <h3 id={`${titleId}-overview`} className="title-3">
                  {quickView.title}
                </h3>
                <p className="body-3 mt-2">{quickView.pitch}</p>
                <p className="body-6 mt-3 text-muted">{quickView.featured}</p>
              </motion.section>

              {/* Facts */}
              <motion.dl variants={item} className="mt-6 grid grid-cols-2 gap-2">
                {quickView.facts.map((f) => (
                  <div key={f.k} className="rounded-2xl bg-surface-2 p-3">
                    <dt className="caption-4 text-muted">{f.k}</dt>
                    <dd className="body-6 mt-1">
                      {f.v}
                      {f.k === "Based in" && <LocalTime />}
                    </dd>
                  </div>
                ))}
              </motion.dl>

              {/* Featured work */}
              <motion.section variants={item} className="mt-8" aria-labelledby={`${titleId}-proof`}>
                <h3 id={`${titleId}-proof`} className="title-3">
                  Featured projects
                </h3>
                <ul className="mt-3 space-y-2">
                  {featured.map((project) => {
                    const card = cardOf(project);
                    return (
                      <li key={project.slug}>
                        <Link
                          href={projectHref(project.slug)}
                          onClick={onClose}
                          className="group flex min-h-11 items-center gap-4 rounded-2xl border border-surface-3 p-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-2"
                        >
                          <ProjectBadge project={project} size={36} />
                          <span className="flex flex-1 flex-col">
                            <span className="body-6">{project.name}</span>
                            <span className="caption-2 text-muted">{card.label}</span>
                          </span>
                          <ArrowRight
                            size={16}
                            aria-hidden
                            className="shrink-0 text-muted transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </motion.section>

              {/* Skills */}
              <motion.section variants={item} className="mt-8" aria-labelledby={`${titleId}-skills`}>
                <h3 id={`${titleId}-skills`} className="title-3">
                  My responsibilities
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {quickView.skills.map((s) => (
                    <li key={s} className="caption-1 rounded-full border border-surface-3 px-3 py-1">
                      {s}
                    </li>
                  ))}
                </ul>
              </motion.section>

              {/* Teams */}
              <motion.section variants={item} className="mt-8" aria-labelledby={`${titleId}-teams`}>
                <h3 id={`${titleId}-teams`} className="title-3">
                  Where I’ve worked
                </h3>
                <p className="body-6 mt-2 text-muted">{experience.map((e) => e.company).join(", ")}</p>
              </motion.section>

              {/* Actions */}
              <motion.div variants={item} className="mt-auto grid gap-2 pt-8 sm:grid-cols-2">
                <Link
                  href={projectHref("qsap")}
                  onClick={onClose}
                  className="button-md inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-3 py-2 text-black transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--ink-hover)] active:scale-[0.98]"
                >
                  View QSAP
                </Link>
                <Link
                  href={resumeHref}
                  onClick={onClose}
                  className="button-md inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-surface-3 px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 active:scale-[0.98]"
                >
                  View resume
                </Link>
                {site.cvUrl && (
                  <a
                    href={site.cvUrl}
                    download
                    className="button-md inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-surface-3 px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 active:scale-[0.98] sm:col-span-2"
                  >
                    <FileArrowDown size={18} aria-hidden />
                    Download resume (PDF)
                  </a>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Shahzaib's local time, so someone in another time zone can tell when a reply is likely. */
function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: site.timeZone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  if (!time) return null;
  return <span className="block text-muted tabular-nums">{time} local time</span>;
}
