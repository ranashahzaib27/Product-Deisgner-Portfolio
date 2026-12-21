"use client";

import { AnimatePresence, motion } from "framer-motion";
import { withBase } from "@/lib/base";
import { useRef, useState } from "react";
import { useReduced } from "@/lib/hooks";
import { findSecret } from "@/lib/secrets";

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
  const reduced = useReduced();
  const pointer = useRef<string>("");

  const play = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    setActive(true);
    findSecret("wave");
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
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onPointerEnter={(e) => e.pointerType === "mouse" && play()}
      onPointerLeave={(e) => e.pointerType === "mouse" && stop()}
      // Keyboard focus plays it; a tap or click focuses too, so only count visible focus
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && play()}
      onBlur={stop}
      // Touch and keyboard toggle; a mouse already plays on hover
      onClick={() => {
        const was = pointer.current;
        pointer.current = "";
        if (was === "mouse") return;
        if (active) stop();
        else play();
      }}
      className="group relative mx-auto block aspect-square w-full max-w-[520px] cursor-pointer rounded-3xl bg-transparent light:overflow-hidden light:bg-pure-black"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed public asset, blended over the hero */}
      <img
        src={withBase("/images/avatar-3d.png")}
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
        src={withBase("/videos/avatar-wave.mp4")}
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

      <AnimatePresence>{active && <Hello reduced={reduced} />}</AnimatePresence>
    </button>
  );
}

const spring = { type: "spring", stiffness: 420, damping: 18 } as const;

/** A speech bubble above the waving hand: the bubble springs out, then "Hi!" pops in letter by letter. */
function Hello({ reduced }: { reduced: boolean }) {
  const pop = (delay: number) =>
    reduced
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }
      : {
          initial: { opacity: 0, y: 14, rotate: -18, scale: 0.4 },
          animate: { opacity: 1, y: 0, rotate: 0, scale: 1 },
          transition: { ...spring, delay },
        };

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <motion.div
        className="absolute top-[7%] right-[5%] origin-bottom-left"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5, rotate: -10 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: -4 }}
        exit={{ opacity: 0, scale: reduced ? 1 : 0.8, transition: { duration: 0.15 } }}
        transition={reduced ? { duration: 0.2 } : spring}
      >
        <div className="relative rounded-[28px] bg-white px-6 pt-3 pb-4 text-left text-black">
          <p className="flex items-baseline font-semibold leading-none tracking-[-0.04em] text-[clamp(48px,5.4vw,76px)]">
            {["H", "i", "!"].map((ch, i) => (
              <motion.span key={ch} className="inline-block" {...pop(0.12 + i * 0.07)}>
                {ch}
              </motion.span>
            ))}
          </p>
          <motion.p className="caption-1 mt-1 text-black/70" {...pop(0.36)}>
            I&rsquo;m Shahzaib
          </motion.p>
          {/* Tail, pointing down toward him */}
          <span className="absolute -bottom-2 left-7 size-5 rotate-45 rounded-[4px] bg-white" />
        </div>
      </motion.div>

    </div>
  );
}
