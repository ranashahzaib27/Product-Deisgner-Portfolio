"use client";

import { Pause, Play } from "@phosphor-icons/react";
import { useState } from "react";
import { withBase } from "@/lib/base";
import { productLogos } from "@/lib/site";

/**
 * Products Shahzaib designed, as a row of logos that glides sideways on its own, in a loop.
 * Every logo is one colour (white on dark, black on light) so different brand colours read as
 * one set. It pauses while hovered or with its pause button, and stands still for reduced motion.
 */
export function LogoRow() {
  const [paused, setPaused] = useState(false);
  const set = (copy: boolean) =>
    productLogos.map((l) => (
      <li key={`${copy}-${l.name}`} aria-hidden={copy || undefined} className="mx-8 flex h-10 shrink-0 items-center sm:mx-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBase(l.src)}
          alt={copy ? "" : l.name}
          width={l.width}
          height={l.height}
          draggable={false}
          className="h-8 w-auto max-w-[140px] object-contain opacity-70 brightness-0 invert select-none light:invert-0"
        />
      </li>
    ));

  return (
    <section aria-labelledby="logos-title" className="border-y border-surface-3 py-8">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-6">
        <h2 id="logos-title" className="caption-1 text-center text-muted">
          Products I designed
        </h2>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="m-press inline-flex size-11 items-center justify-center rounded-full text-muted hover:text-fg motion-reduce:hidden"
        >
          {paused ? <Play size={16} weight="fill" aria-hidden /> : <Pause size={16} weight="fill" aria-hidden />}
          <span className="sr-only">{paused ? "Play the logo row" : "Pause the logo row"}</span>
        </button>
      </div>
      <div className="group mt-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex w-max animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          {set(false)}
          {set(true)}
        </ul>
      </div>
    </section>
  );
}

