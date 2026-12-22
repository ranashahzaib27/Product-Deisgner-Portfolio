"use client";

import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { scrollToId, useLenis } from "@/components/layout/SmoothScroll";
import { withBase } from "@/lib/base";
import { DESK_CYCLE, deskScreens, firstSrc, screenAt } from "@/lib/desk";
import { useMediaQuery, useReduced } from "@/lib/hooks";
import { projectHref } from "@/lib/links";
import { ease } from "@/lib/motion";
import { getProject } from "@/lib/projects";
import { findSecret } from "@/lib/secrets";
import { useVisitor } from "@/lib/visitor";

// three.js arrives in its own chunk, only when the desk is close to the view
const DeskCanvas = dynamic(() => import("@/components/desk/DeskCanvas"), { ssr: false });

const title = "Step inside the work";

/**
 * A desk in 3D with real screens from the case studies on its monitor.
 *
 * Wide screens: the section holds still while the page scrolls. The camera
 * comes down to the desk, the screen powers on, the screens play one after
 * another as the camera moves round, and the last stretch pushes into the
 * glass until it fills the view. All of it runs back on the way up.
 *
 * Phones, tablets and reduced motion: a framed view of the same desk with a
 * button per screen. Reduced motion draws still frames only.
 */
export function DeskScene() {
  const reduced = useReduced();
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const [failed, setFailed] = useState(false);
  if (wide && !reduced && !failed) return <PinnedDesk onFail={() => setFailed(true)} />;
  return <FramedDesk still={reduced} failed={failed} onFail={() => setFailed(true)} />;
}

function useDeskActions() {
  const router = useRouter();
  return {
    open: (slug: string) => router.push(projectHref(slug)),
    lamp: (on: boolean) => {
      if (!on) findSecret("lamp");
    },
  };
}

/* -------------------------------------------------------------------- */

function PinnedDesk({ onFail }: { onFail: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const near = useInView(ref, { margin: "100% 0px 100% 0px", once: true });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const { company } = useVisitor();
  const lenis = useLenis();
  const act = useDeskActions();

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = screenAt(v);
    setIndex((x) => (x === i ? x : i));
  });

  const introOpacity = useTransform(scrollYProgress, [0, 0.05, 0.11], [1, 1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.11], [0, -40]);
  const [a, b] = DESK_CYCLE;
  const captionOpacity = useTransform(scrollYProgress, [a - 0.02, a + 0.02, b + 0.08, b + 0.14], [0, 1, 1, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.03, 0.06], [0, 1, 0]);

  /** Scroll to the middle of screen i's stretch. */
  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const p = a + ((i + 0.5) / deskScreens.length) * (b - a);
    const y = top + range * p;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y });
  };

  const screen = deskScreens[index];
  const project = getProject(screen.slug);

  return (
    <section ref={ref} aria-labelledby="desk-title" className="theme-dark relative bg-bg" style={{ height: "380vh" }}>
      <div className="sticky top-0 h-dvh overflow-hidden">
        {near && (
          <DeskCanvas
            mode="pinned"
            progress={scrollYProgress}
            index={index}
            company={company}
            onOpen={act.open}
            onLamp={act.lamp}
            onReady={() => setReady(true)}
            onFail={onFail}
            className="absolute inset-0 size-full touch-pan-y"
          />
        )}
        {/* Black until the first screen has loaded, then the desk fades up */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-bg"
          initial={{ opacity: 1 }}
          animate={{ opacity: ready ? 0 : 1 }}
          transition={{ duration: 1.2, ease }}
        />

        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-7xl px-6 pt-28"
        >
          <h2 id="desk-title" className="heading-3 lg:heading-2 max-w-[560px] pb-[0.08em]">
            {title}
          </h2>
          <p className="body-3 mt-4 max-w-[440px] text-muted">
            Real screens from my case studies, on my desk. Keep scrolling and the screen comes to you.
          </p>
        </motion.div>
        <motion.p
          aria-hidden
          style={{ opacity: hintOpacity }}
          className="caption-1 pointer-events-none absolute inset-x-0 bottom-10 text-center text-muted"
        >
          Scroll to sit down
        </motion.p>

        {/* What is on the glass now */}
        <motion.div style={{ opacity: captionOpacity }} className="absolute bottom-8 left-6 xl:left-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <div className="w-[320px] rounded-2xl border border-surface-3 bg-surface-1/80 p-4 backdrop-blur-md">
            <p className="caption-2 text-muted" aria-live="polite">
              On screen, {index + 1} of {deskScreens.length}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={screen.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease }}
              >
                <p className="title-3 mt-1">{project?.name ?? screen.slug}</p>
                <p className="body-6 mt-1 text-muted">{screen.caption}</p>
              </motion.div>
            </AnimatePresence>
            <Link
              href={projectHref(screen.slug)}
              className="group title-4 mt-3 inline-flex min-h-11 items-center gap-2"
            >
              Open the case study
              <ArrowChip />
            </Link>
          </div>
        </motion.div>

        {/* One mark per screen, to jump straight to it */}
        <motion.ol
          style={{ opacity: captionOpacity }}
          aria-label="Screens"
          className="absolute top-1/2 right-6 flex -translate-y-1/2 flex-col gap-1"
        >
          {deskScreens.map((s, i) => {
            const on = i === index;
            return (
              <li key={s.slug}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={on || undefined}
                  aria-label={`Show ${getProject(s.slug)?.name ?? s.slug}`}
                  className="flex size-11 items-center justify-center"
                >
                  <span
                    className={`block w-1.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      on ? "h-6 bg-white" : "h-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </motion.ol>

        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToId(lenis, "work");
          }}
          className="caption-1 absolute right-6 bottom-8 inline-flex min-h-11 items-center rounded-full border border-surface-3 bg-surface-1/70 px-4 text-muted backdrop-blur-md transition-colors hover:text-fg"
        >
          Skip to the work
        </a>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- */

function FramedDesk({ still, failed, onFail }: { still: boolean; failed: boolean; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const near = useInView(box, { margin: "50% 0px 50% 0px", once: true });
  const inView = useInView(box, { amount: 0.4 });
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const { company } = useVisitor();
  const act = useDeskActions();

  // Play through the screens on its own until someone picks one
  useEffect(() => {
    if (still || picked || !inView) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % deskScreens.length), 5000);
    return () => window.clearInterval(id);
  }, [still, picked, inView]);

  const screen = deskScreens[index];
  const project = getProject(screen.slug);

  return (
    <section aria-labelledby="desk-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="desk-title"
        title={title}
        intro="Real screens from my case studies, on my desk. Tap the screen to open one, or tap the lamp to change its colour."
      />
      <div
        ref={box}
        className="theme-dark relative mt-12 aspect-[4/5] overflow-hidden rounded-3xl border border-surface-3 bg-bg sm:aspect-[16/10]"
      >
        {failed ? (
          // No WebGL: the screen itself, framed
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={withBase(firstSrc(screen))}
            alt=""
            className="absolute inset-0 size-full object-cover object-top"
          />
        ) : (
          near && (
            <DeskCanvas
              mode={still ? "still" : "compact"}
              index={index}
              company={company}
              onOpen={act.open}
              onLamp={act.lamp}
              onReady={() => {}}
              onFail={onFail}
              className="absolute inset-0 size-full touch-pan-y"
            />
          )
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16">
          <p className="title-4">{project?.name}</p>
          <p className="caption-1 mt-1 text-muted">{screen.caption}</p>
        </div>
      </div>
      <div role="group" aria-label="Choose a screen" className="mt-4 flex flex-wrap gap-2">
        {deskScreens.map((s, i) => {
          const on = i === index;
          return (
            <button
              key={s.slug}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setPicked(true);
                setIndex(i);
              }}
              className={`title-4 inline-flex min-h-11 items-center rounded-full border px-4 transition-colors duration-300 ${
                on ? "border-transparent bg-white text-black" : "border-surface-3 text-muted hover:text-fg"
              }`}
            >
              {getProject(s.slug)?.name ?? s.slug}
            </button>
          );
        })}
        <Link href={projectHref(screen.slug)} className="group title-4 ml-auto inline-flex min-h-11 items-center gap-2">
          Open {project?.name}
          <ArrowChip />
        </Link>
      </div>
    </section>
  );
}
