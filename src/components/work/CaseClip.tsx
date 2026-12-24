"use client";

import { Pause, Play } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/base";
import { useReduced, useSaveData } from "@/lib/hooks";
import type { Clip } from "@/lib/projects";

/** Frames narrower than this, in CSS pixels, get the small file. */
const SMALL = 480;

/**
 * A short silent loop of the product inside a case study. It loads and plays
 * only while it is on screen, and the button stops it. With reduced motion or
 * data saver on it waits on a still frame until the reader presses play.
 */
export function CaseClip({ clip }: { clip: Clip }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReduced();
  const saveData = useSaveData();
  const waits = reduced || saveData;
  // The reader's own choice from the button. Until then the clip follows their settings.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [inView, setInView] = useState(false);
  const [shown, setShown] = useState(false);
  const wanted = choice ? choice === "play" : !waits;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sync = () => {
      if (!wanted || !inView || document.hidden) return v.pause();
      if (!v.getAttribute("src")) v.src = withBase(v.clientWidth < SMALL ? clip.small : clip.wide);
      // Refused autoplay leaves the still frame in place
      v.play().catch(() => {});
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [wanted, inView, clip]);

  return (
    <figure>
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-surface-1">
        <Image src={clip.still} alt={clip.alt} fill placeholder="blur" sizes="(min-width: 1152px) 880px, 100vw" className="object-cover" />
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          tabIndex={-1}
          disablePictureInPicture
          onPlaying={() => setShown(true)}
          className="pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ opacity: shown ? 1 : 0 }}
        />
        <button
          type="button"
          onClick={() => setChoice(wanted ? "pause" : "play")}
          aria-label={wanted ? "Pause the clip" : "Play the clip"}
          className="m-press absolute right-2 bottom-2 grid size-11 place-items-center"
        >
          <span className="grid size-9 place-items-center rounded-full bg-pure-black/70 text-pure-white">
            {wanted ? <Pause size={16} weight="fill" aria-hidden /> : <Play size={16} weight="fill" aria-hidden />}
          </span>
        </button>
      </div>
      <figcaption className="caption-2 mt-3 text-muted">{clip.caption}</figcaption>
    </figure>
  );
}
