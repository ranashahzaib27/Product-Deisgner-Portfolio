"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/base";
import { useReduced, useSaveData } from "@/lib/hooks";
import type { Clip } from "@/lib/projects";

/** Frames narrower than this, in CSS pixels, get the small file. */
const SMALL = 480;

/**
 * A short silent loop of the product in use, laid over the still cover.
 * Nothing is fetched until `play` is first true, and it stops when `play` is
 * false or the tab is hidden. The still stays underneath, so it is what shows
 * while the clip loads, if it can't play, with reduced motion and with data
 * saver on. Decorative: the still's alt text describes the project.
 */
export function CoverClip({ clip, play, focus }: { clip: Clip; play: boolean; focus?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReduced();
  const saveData = useSaveData();
  const allowed = !reduced && !saveData;
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || !allowed) return;
    const sync = () => {
      if (!play || document.hidden) return v.pause();
      if (!v.getAttribute("src")) v.src = withBase(v.clientWidth < SMALL ? clip.small : clip.wide);
      // Refused autoplay leaves the still in place
      v.play().catch(() => {});
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      v.pause();
    };
  }, [play, allowed, clip]);

  if (!allowed) return null;
  return (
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
      style={{ opacity: shown ? 1 : 0, objectPosition: focus }}
    />
  );
}
