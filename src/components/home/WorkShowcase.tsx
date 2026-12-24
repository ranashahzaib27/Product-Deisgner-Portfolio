"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ProjectTags } from "@/components/ui/ProjectTags";
import Image from "next/image";
import Link from "next/link";
import { ProjectBadge } from "@/components/ui/ProjectBadge";
import { Pause, Play } from "@phosphor-icons/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { CoverClip } from "@/components/work/CoverClip";
import { MascotSticker } from "@/components/ui/MascotSticker";
import { gsap, SCRUB } from "@/lib/gsap";
import { useRichMotion, useSaveData } from "@/lib/hooks";
import { projectHref } from "@/lib/links";
import { ease } from "@/lib/motion";
import { cardOf, type Project } from "@/lib/projects";

/** Scroll per project, as a share of the viewport height. */
const STEP = 80;
/** Share of each step spent bringing the next cover in; the rest holds it still. */
const REVEAL = 0.6;
/** How far the stage leans towards the pointer, in degrees. */
const TILT = 4;
/** Resting places of the covers that wait behind, nearest first, then out of sight. */
const WAIT = [
  { yPercent: -5, scale: 0.93, autoAlpha: 1 },
  { yPercent: -9.5, scale: 0.86, autoAlpha: 0.6 },
  { yPercent: -9.5, scale: 0.8, autoAlpha: 0 },
];

/**
 * Desktop only. The section holds still while the page scrolls past it. The
 * covers are a deck with depth: the next ones wait behind, smaller and a
 * little higher; each in turn slides up over the current one, which drifts
 * up, shrinks and dims, while the picture inside moves the other way. A glow
 * in the project's colour moves slowest and the mascot fastest. One timeline
 * tied to the scrollbar, so it runs back on the way up.
 */
export function WorkShowcase({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const [active, setActive] = useState(0);
  const lenis = useLenis();
  const rich = useRichMotion();
  const saveData = useSaveData();
  const [inView, setInView] = useState(false);
  // The reader's own stop, from the pause button; stays until they press play
  const [stopped, setStopped] = useState(false);

  // Moving covers play only while the stage is on screen
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context((self) => {
      const all = (q: string) => self.selector?.(q) as HTMLElement[];
      const covers = all("[data-cover]");
      const pictures = all("[data-picture]");
      const dims = all("[data-dim]");
      const waits = all("[data-wait]");
      const glows = all("[data-glow]");
      const wait = (k: number) => WAIT[Math.min(k, WAIT.length - 1)];

      gsap.set([covers, waits], { transformOrigin: "50% 0%" });
      // Covers not in play yet are hidden, so the browser has nothing to draw for them
      gsap.set(covers.slice(1), { yPercent: 104, visibility: "hidden" });
      gsap.set(pictures, { scale: 1.12, yPercent: (i) => (i ? -6 : 0) });
      gsap.set(waits, { yPercent: (i) => wait(i).yPercent, scale: (i) => wait(i).scale, autoAlpha: (i) => wait(i).autoAlpha });
      gsap.set(glows, { opacity: (i) => (i ? 0 : 1) });

      let shown = 0;
      const tl = gsap.timeline({
        defaults: { ease: "none", duration: REVEAL },
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: SCRUB },
        // State changes only when another project takes over, never per frame
        onUpdate: () => {
          const t = tl.time();
          const i = Math.min(n - 1, Math.floor(t) + (t % 1 > REVEAL / 2 ? 1 : 0));
          if (i !== shown) setActive((shown = i));
        },
      });
      for (let i = 0; i < n - 1; i++) {
        // Medium: the covers, and the picture inside each moving against them
        tl.set(covers[i + 1], { visibility: "visible" }, i + 0.001)
          .to(covers[i + 1], { yPercent: 0 }, i)
          .to(pictures[i + 1], { yPercent: 0 }, i)
          .to(covers[i], { yPercent: -12, scale: 0.94 }, i)
          .to(pictures[i], { yPercent: 6 }, i)
          .to(dims[i], { opacity: 0.6 }, i)
          .to(covers[i], { autoAlpha: 0, duration: REVEAL * 0.25 }, i + REVEAL * 0.75);
        // The queue behind moves up one place; waits[k] is the cover after next, and so on
        tl.to(waits[i], { autoAlpha: 0 }, i);
        for (let k = i + 1; k < waits.length; k++) tl.to(waits[k], wait(k - i - 1), i);
        // Slow: the glow changes colour
        tl.to(glows[i], { opacity: 0 }, i).to(glows[i + 1], { opacity: 1 }, i);
        // Fast: the mascot leaves upwards, and the next one follows it in from below
        tl.fromTo("[data-sticker]", { y: 0 }, { y: -48, duration: REVEAL / 2, immediateRender: false }, i)
          .fromTo("[data-sticker]", { y: 48 }, { y: 0, duration: REVEAL / 2, immediateRender: false }, i + REVEAL / 2);
      }
      tl.fromTo("[data-glows]", { y: 24 }, { y: -24, duration: n - 1 }, 0);
    }, ref);
    return () => ctx.revert();
  }, [n]);

  // The stage leans towards the pointer
  useEffect(() => {
    const el = stage.current;
    const card = tilt.current;
    if (!rich || !el || !card) return;
    const x = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const half = gsap.utils.clamp(-1, 1);
      x(half(((e.clientX - r.left) / r.width) * 2 - 1) * TILT);
      y(half(((e.clientY - r.top) / r.height) * 2 - 1) * -TILT);
    };
    const rest = () => (x(0), y(0));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", rest);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", rest);
      gsap.killTweensOf(card);
      gsap.set(card, { clearProps: "transform" });
    };
  }, [rich]);

  const go = (i: number) => {
    const el = ref.current;
    if (!el || n < 2) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    // the point where cover i has just come to rest
    const at = i === 0 ? 0 : (i - 1 + REVEAL) / (n - 1);
    const target = top + range * at + 2;
    if (lenis) lenis.scrollTo(target, { duration: 1 });
    else window.scrollTo({ top: target });
  };

  const p = projects[active] ?? projects[0];
  if (!p) return null;
  const card = cardOf(p);

  return (
    <div ref={ref} className="relative mt-12" style={{ height: `calc(100dvh + ${(n - 1) * STEP}vh)` }}>
      <div className="sticky top-0 flex h-dvh items-start pt-24">
        <div className="grid w-full grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-10">
          {/* The story of the project in view */}
          <div className="flex min-h-[520px] flex-col">
            <ol className="flex flex-col gap-1" aria-label="Projects">
              {projects.map((q, i) => {
                const on = i === active;
                return (
                  <li key={q.slug}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={on ? "true" : undefined}
                      className={`title-3 inline-flex min-h-11 items-center gap-3 text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        on ? "text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      <span
                        aria-hidden
                        className="size-2 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ backgroundColor: q.color, transform: on ? "scale(1)" : "scale(0)" }}
                      />
                      {q.name}
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="relative mt-auto pt-8" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={p.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease } }}
                  transition={{ duration: 0.35, ease }}
                >
                  <div className="flex items-center gap-3">
                    <ProjectBadge project={p} />
                    <p className="caption-2 text-muted">{card.label}</p>
                  </div>
                  <h3 className="heading-6 mt-2">{card.title}</h3>
                  <p className="body-6 mt-2 text-muted">{card.body}</p>
                  <ProjectTags project={p} className="mt-4" />
                  <Link
                    href={projectHref(p.slug)}
                    className="button-md group m-press mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-black"
                  >
                    {card.cta}
                    <ArrowChip tone="dark" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* The stage: the glow, the covers waiting behind, then the covers in play */}
          <div ref={stage} className="relative [perspective:1200px]">
            <div data-glows aria-hidden className="pointer-events-none absolute -inset-x-6 -inset-y-20 opacity-50 light:opacity-35">
              {projects.map((q) => (
                <div
                  key={q.slug}
                  data-glow
                  className="absolute inset-0"
                  style={{ background: `radial-gradient(closest-side, ${q.color}, transparent)` }}
                />
              ))}
            </div>
            <div ref={tilt} className="relative">
              <div data-sticker className="pointer-events-none absolute inset-0 z-20">
                <AnimatePresence mode="popLayout">
                  <MascotSticker key={p.slug} slug={p.slug} size={120} pop="mount" className="-bottom-8 -left-8" />
                </AnimatePresence>
              </div>
              <Link
                href={projectHref(p.slug)}
                data-cursor="View"
                tabIndex={-1}
                aria-hidden
                // Open at the top, where the deck shows; closed at the foot, where the next cover comes in
                className="relative block aspect-[16/10] [clip-path:inset(-20%_0_0_0_round_24px)]"
              >
                {projects.slice(1).map((q, i) => (
                  <div key={q.slug} data-wait className="absolute inset-0 overflow-hidden rounded-3xl bg-surface-1" style={{ zIndex: n - i }}>
                    <CoverImage project={q} />
                    <span className="absolute inset-0 bg-pure-black/50" />
                  </div>
                ))}
                {projects.map((q, i) => (
                  <div key={q.slug} data-cover className="absolute inset-0 overflow-hidden rounded-3xl bg-surface-1 will-change-transform" style={{ zIndex: n + 1 + i }}>
                    <div data-picture className="relative size-full">
                      <CoverImage project={q} />
                      {q.clip && <CoverClip clip={q.clip} play={i === active && inView && !stopped} focus={q.cover.focus} />}
                    </div>
                    <span data-dim className="absolute inset-0 bg-pure-black opacity-0" />
                  </div>
                ))}
                <span
                  className="caption-2 absolute right-4 bottom-4 rounded-full bg-pure-black/60 px-3 py-1 tabular-nums text-pure-white"
                  style={{ zIndex: 2 * n + 1 }}
                >
                  {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </span>
              </Link>
              {p.clip && !saveData && (
                <button
                  type="button"
                  onClick={() => setStopped((v) => !v)}
                  aria-label={stopped ? "Play the moving cover" : "Pause the moving cover"}
                  className="m-press absolute top-1 right-1 z-20 grid size-11 place-items-center"
                >
                  <span className="grid size-7 place-items-center rounded-full bg-pure-black/60 text-pure-white backdrop-blur-md">
                    {stopped ? <Play size={12} weight="fill" aria-hidden /> : <Pause size={12} weight="fill" aria-hidden />}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CoverImage({ project: q }: { project: Project }) {
  return (
    <Image
      src={q.cover.src}
      alt=""
      fill
      placeholder="blur"
      sizes="(min-width: 1152px) 700px, 60vw"
      style={{ objectPosition: q.cover.focus }}
      className="object-cover"
    />
  );
}
