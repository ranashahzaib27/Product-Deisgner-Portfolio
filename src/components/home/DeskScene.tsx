"use client";

import { Lightbulb } from "@phosphor-icons/react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { Rolling } from "@/components/ui/Rolling";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { scrollToId, useLenis } from "@/components/layout/SmoothScroll";
import { withBase } from "@/lib/base";
import { DESK_CYCLE, deskScreens, firstSrc, screenAt } from "@/lib/desk";
import { useMediaQuery, usePointerFine, useReduced } from "@/lib/hooks";
import { projectHref } from "@/lib/links";
import { ease } from "@/lib/motion";
import { getProject } from "@/lib/projects";
import { findSecret } from "@/lib/secrets";
import { useTheme } from "@/lib/theme";
import { useVisitor } from "@/lib/visitor";

// three.js arrives in its own chunk, only when the desk is close to the view
const DeskCanvas = dynamic(() => import("@/components/desk/DeskCanvas"), { ssr: false });

const title = "Step inside the work";

/**
 * A desk in 3D with real screens from the case studies on its monitor.
 *
 * Every screen size gets the same story: the section holds still while the
 * page scrolls, the camera comes down to the desk, the screen powers on and
 * plays the screens one after another, and the last stretch pushes into the
 * glass. All of it runs back on the way up.
 *
 * - Desktop: the full scene, and the screen covers the view at the end.
 * - Phones and tablets: a lighter scene (fewer pixels and particles), a
 *   shorter scroll, and in portrait the monitor sits across the width and
 *   the push-in ends with the screen edge to edge, so nothing is cropped.
 *   Touch scrolls normally; the lamp has its own button.
 * - Reduced motion, or no WebGL: a framed view with a button per screen.
 */
export function DeskScene() {
  const reduced = useReduced();
  const [failed, setFailed] = useState(false);
  if (!reduced && !failed) return <PinnedDesk onFail={() => setFailed(true)} />;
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

/** A small button that taps the lamp, for touch and keyboard. */
function LampButton({ onPress }: { onPress: () => void }) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label="Change the lamp colour"
      className="title-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 text-muted transition-colors hover:text-fg"
    >
      <Lightbulb aria-hidden size={18} />
      Lamp
    </button>
  );
}

/** One project in the card's row of steps: full once passed, filling while on screen. */
function Step({ i, n, through, on, onGo }: { i: number; n: number; through: MotionValue<number>; on: boolean; onGo: () => void }) {
  const fill = useTransform(through, (v) => Math.min(1, Math.max(0, v * n - i)));
  const name = getProject(deskScreens[i].slug)?.name ?? deskScreens[i].slug;
  return (
    <li className="flex-1">
      <button
        type="button"
        onClick={onGo}
        aria-current={on || undefined}
        aria-label={`Show ${name}`}
        className="group flex h-8 w-full items-center"
      >
        <span className="h-1 w-full overflow-hidden rounded-full bg-surface-3 transition-[height] duration-300 group-hover:h-1.5">
          <motion.span className="block h-full origin-left rounded-full bg-white" style={{ scaleX: fill }} />
        </span>
      </button>
    </li>
  );
}

/** One word of the title, rising out of its line as the section scrolls into view. */
function RiseWord({ word, i, of, progress }: { word: string; i: number; of: number; progress: MotionValue<number> }) {
  const start = 0.35 + (i / of) * 0.35;
  const y = useTransform(progress, [start, start + 0.3], ["105%", "0%"]);
  return (
    <span className="inline-block overflow-hidden pb-[0.08em] align-top">
      <motion.span className="inline-block" style={{ y }}>
        {word}
      </motion.span>
      &nbsp;
    </span>
  );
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
  // Phones and tablets, or anything without a mouse, get the lighter scene and a shorter scroll
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const fine = usePointerFine();
  const lite = !(wide && fine);
  // Follows the site's theme: a dark room at night, a bright one in the light theme
  const light = useTheme() === "light";

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = screenAt(v);
    setIndex((x) => (x === i ? x : i));
  });

  const introOpacity = useTransform(scrollYProgress, [0, 0.05, 0.11], [1, 1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.11], [0, -40]);
  const [a, b] = DESK_CYCLE;
  const captionOpacity = useTransform(scrollYProgress, [a - 0.02, a + 0.02, b + 0.08, b + 0.14], [0, 1, 1, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.03, 0.06], [0, 1, 0]);
  // From the section's top entering the view to it reaching the top: the title rises word by word
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  // How far through the screens, for the bar in the card
  const through = useTransform(scrollYProgress, [a, b], [0, 1], { clamp: true });
  const words = title.split(" ");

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
    <section
      ref={ref}
      aria-labelledby="desk-title"
      className={`relative bg-bg ${light ? "" : "theme-dark"}`}
      style={{ height: lite ? "300svh" : "380vh" }}
    >
      {/* svh, not dvh: a phone's address bar showing and hiding must not resize the scene */}
      <div className="sticky top-0 h-svh overflow-hidden">
        {near && (
          <DeskCanvas
            mode="pinned"
            lite={lite}
            light={light}
            progress={scrollYProgress}
            index={index}
            company={company}
            onOpen={act.open}
            onLamp={act.lamp}
            onNext={() => goTo((index + 1) % deskScreens.length)}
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
          className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-7xl px-6 pt-36 sm:pt-28"
        >
          <h2 id="desk-title" aria-label={title} className="heading-4 sm:heading-3 lg:heading-2 max-w-[560px] pb-[0.08em]">
            {words.map((w, i) => (
              <RiseWord key={w + i} word={w} i={i} of={words.length} progress={enter} />
            ))}
          </h2>
          <p className="body-6 sm:body-3 mt-3 max-w-[440px] text-muted sm:mt-4">
            Real screens from my case studies, on my desk. Scroll to sit down, drag to look around, and tap any glowing dot.
          </p>
        </motion.div>
        <motion.p
          aria-hidden
          style={{ opacity: hintOpacity }}
          className="caption-1 pointer-events-none absolute inset-x-0 bottom-10 text-center text-muted"
        >
          Scroll to sit down
        </motion.p>

        {/* What is on the glass now: full width along the foot on phones, a card at the left on desktop */}
        <motion.div
          style={{ opacity: captionOpacity }}
          className="absolute inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-8 sm:left-6 xl:left-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]"
        >
          <div
            className="rounded-2xl border border-surface-3 bg-surface-1/85 p-4 backdrop-blur-md transition-shadow duration-700 sm:w-[340px]"
            // A soft glow in the colour of the project on screen
            style={{ boxShadow: `0 20px 60px -24px ${screen.light}` }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="caption-2 flex items-center gap-1 text-muted">
                <span className="sr-only" aria-live="polite">
                  On screen, {index + 1} of {deskScreens.length}
                </span>
                <span aria-hidden>On screen</span>
                <span aria-hidden className="title-4 ml-1 text-fg">
                  <Rolling value={index + 1} />
                </span>
                <span aria-hidden>/ {String(deskScreens.length).padStart(2, "0")}</span>
              </p>
            </div>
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
            {/* One step per project: done ones full, the current one filling as you scroll. Tap one to go to it */}
            <ol aria-label="Projects" className="mt-2 -mb-1 flex gap-1">
              {deskScreens.map((s, i) => (
                <Step key={s.slug} i={i} n={deskScreens.length} through={through} on={i === index} onGo={() => goTo(i)} />
              ))}
            </ol>
            <Link href={projectHref(screen.slug)} className="group title-4 mt-1 inline-flex min-h-11 items-center gap-2">
              Open the case study
              <ArrowChip />
            </Link>
          </div>
        </motion.div>

        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToId(lenis, "work");
          }}
          className="caption-1 absolute top-20 right-4 inline-flex min-h-11 items-center px-2 text-muted underline-offset-4 transition-colors hover:text-fg hover:underline sm:top-auto sm:right-6 sm:bottom-8"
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
  const [taps, setTaps] = useState(0);
  const light = useTheme() === "light";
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
        intro="Real screens from my case studies, on my desk. Tap the screen to open one, the calendar for the next, or the lamp to change its colour."
      />
      <div
        ref={box}
        className={`relative mt-12 aspect-[4/5] overflow-hidden rounded-3xl border border-surface-3 bg-bg sm:aspect-[16/10] ${light ? "" : "theme-dark"}`}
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
              lite
              light={light}
              lampTaps={taps}
              index={index}
              company={company}
              onOpen={act.open}
              onLamp={act.lamp}
              onNext={() => {
                setPicked(true);
                setIndex((x) => (x + 1) % deskScreens.length);
              }}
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
        {!failed && <LampButton onPress={() => setTaps((t) => t + 1)} />}
        <Link href={projectHref(screen.slug)} className="group title-4 ml-auto inline-flex min-h-11 items-center gap-2">
          Open {project?.name}
          <ArrowChip />
        </Link>
      </div>
    </section>
  );
}
