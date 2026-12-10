"use client";

import { useRef, useState } from "react";

const mask = "[mask-image:linear-gradient(to_bottom,black_78%,transparent_100%)]";

/**
 * A monochrome 3D portrait that turns into a colour clip of the same
 * character waving. Hover on desktop, tap or keyboard focus elsewhere. The
 * black backgrounds of both are blended away with `lighten`, and the foot
 * of each fades out so the bust sits in the hero without an edge.
 */
export function HeroAvatar() {
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);

  const play = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    setActive(true);
    // Muted inline playback is allowed without a gesture; ignore an interrupted play()
    v.play().catch(() => setActive(false));
  };

  const stop = () => {
    setActive(false);
    const v = video.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
  };

  return (
    <button
      type="button"
      aria-label="Shahzaib as a 3D character. Play the wave"
      aria-pressed={active}
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      onBlur={stop}
      onClick={() => (active ? stop() : play())}
      className="group relative mx-auto block aspect-square w-full max-w-[520px] cursor-pointer rounded-3xl bg-transparent"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed public asset, blended over the hero */}
      <img
        src="/images/avatar-3d.png"
        alt=""
        width={1024}
        height={1024}
        fetchPriority="high"
        className={`absolute inset-0 size-full object-contain mix-blend-lighten ${mask} transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          active ? "opacity-0" : "opacity-100"
        }`}
      />
      <video
        ref={video}
        src="/videos/avatar-wave.mp4"
        muted
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        onEnded={stop}
        className={`absolute inset-0 size-full object-contain mix-blend-lighten ${mask} transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          active ? "opacity-100" : "opacity-0"
        }`}
      />
    </button>
  );
}
