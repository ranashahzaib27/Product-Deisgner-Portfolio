"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Pause, Play } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { ParallaxFrame } from "@/components/ui/Parallax";
import { FitImage } from "@/components/ui/FitImage";
import { CoverClip } from "@/components/work/CoverClip";
import { useReduced, useSaveData } from "@/lib/hooks";
import type { Slide } from "@/lib/projects";

/** Seconds each slide stays in view while the story plays. */
const HOLD = 3.6;

/**
 * Real screens from the project, played like a story: the cover first, then
 * the screens, with a progress bar per slide along the top and a label for
 * the slide at the foot. It plays only while the card is on screen. A mouse
 * across the frame picks a slide and holds it; leaving lets the story go on.
 * With reduced motion it stays on the cover and only the mouse moves it.
 * A cover with a clip plays one loop of it before the story moves on.
 */
export function ProjectMedia({
  slides,
  color,
  sizes,
  priority = false,
  href,
}: {
  slides: Slide[];
  color: string;
  sizes: string;
  priority?: boolean;
  /** Where a click on the pictures goes. The card's title link is the one keyboards and screen readers use. */
  href?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const saveData = useSaveData();
  const [i, setI] = useState(0);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);
  // The reader's own stop, from the pause button; stays until they press play
  const [stopped, setStopped] = useState(false);
  // The other screens load once the card nears the screen, not with the page
  const [woke, setWoke] = useState(false);
  const many = slides.length > 1;
  const playing = many && inView && !held && !stopped && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el || !many) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setWoke(true);
      },
      { rootMargin: "100px 0px", threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [many]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!many || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const n = Math.min(slides.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * slides.length)));
    if (!woke) setWoke(true);
    if (!held) setHeld(true);
    if (n !== i) setI(n);
  };

  const frame = (
      <ParallaxFrame depth={8} className="absolute inset-0">
        {slides.map((s, n) => (
          <div
            key={n}
            className="absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ opacity: n === i ? 1 : 0, transform: n === i || reduced ? "scale(1)" : "scale(1.03)" }}
            aria-hidden={n !== 0}
          >
            {(n === 0 || woke) && (
              <FitImage src={s.shot.src} alt={n === 0 ? s.shot.alt : ""} focus={s.shot.focus} sizes={sizes} priority={priority && n === 0} />
            )}
            {s.clip && <CoverClip clip={s.clip} play={n === i && inView && !stopped} focus={s.shot.focus} />}
          </div>
        ))}
      </ParallaxFrame>
  );

  const next = () => setI((n) => (n + 1) % slides.length);
  const slide = slides[i] ?? slides[0];
  const hold = slide?.clip && !saveData ? slide.clip.seconds : HOLD;

  return (
    <div
      ref={ref}
      className="relative size-full overflow-hidden"
      style={{ backgroundColor: color }}
      onPointerMove={onMove}
      onPointerLeave={() => {
        setHeld(false);
        if (reduced) setI(0);
      }}
    >
      {href ? (
        <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0">
          {frame}
        </Link>
      ) : (
        frame
      )}

      {many && (
        <div aria-hidden className="pointer-events-none absolute top-3 right-14 left-3 flex gap-1.5">
          {slides.map((_, n) => (
            <span key={n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-pure-white/30">
              {n === i && playing ? (
                <motion.span
                  key={`${i}-run`}
                  className="block h-full origin-left rounded-full bg-pure-white"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: hold, ease: "linear" }}
                  onAnimationComplete={next}
                />
              ) : (
                <span
                  className="block h-full origin-left rounded-full bg-pure-white"
                  style={{ transform: `scaleX(${n <= i ? 1 : 0})` }}
                />
              )}
            </span>
          ))}
        </div>
      )}

      {many && !reduced && (
        <button
          type="button"
          onClick={() => setStopped((v) => !v)}
          aria-label={stopped ? "Play the project screens" : "Pause the project screens"}
          className="m-press absolute top-0 right-0 z-10 grid size-11 place-items-center"
        >
          <span className="grid size-7 place-items-center rounded-full bg-pure-black/60 text-pure-white backdrop-blur-md">
            {stopped ? <Play size={12} weight="fill" aria-hidden /> : <Pause size={12} weight="fill" aria-hidden />}
          </span>
        </button>
      )}

      {slide && (
        <span
          aria-hidden
          className="caption-2 pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-pure-black/60 px-3 py-1 text-pure-white backdrop-blur-md"
        >
          <span className="size-1.5 rounded-full bg-pure-white" />
          {slide.caption}
        </span>
      )}
    </div>
  );
}
