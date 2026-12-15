"use client";

import { withBase } from "@/lib/base";
import Link from "next/link";
import { projectHref } from "@/lib/links";
import { projects } from "@/lib/projects";

const FRAMES = 36;
/** A different turn of the mascot between each name, so the strip feels alive at rest. */
const turns = [0, 5, 31, 2, 33, 6];

/**
 * Every product in the portfolio as one monochrome strip, the way a studio
 * shows client logos. Names are links to the case studies. It glides on its
 * own in a slow loop, pauses on hover or keyboard focus, and stands still
 * for reduced motion.
 */
export function ProjectStrip() {

  const row = (copy: boolean) =>
    projects.map((p, i) => (
      <li key={`${copy}-${p.slug}`} className="flex shrink-0 items-center" aria-hidden={copy || undefined}>
        <Link
          href={projectHref(p.slug)}
          tabIndex={copy ? -1 : undefined}
          className="heading-5 sm:heading-4 inline-flex min-h-11 items-center whitespace-nowrap text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg focus-visible:text-fg"
        >
          {p.name}
        </Link>
        <MascotTurn frame={turns[i % turns.length]} />
      </li>
    ));

  return (
    <section aria-labelledby="strip-title" className="overflow-hidden border-y border-surface-3 py-8">
      <div className="mx-auto mb-4 max-w-6xl px-6">
        <h2 id="strip-title" className="caption-1 text-muted">
          Case studies
        </h2>
      </div>
      <div className="group">
        <ul className="flex w-max items-center animate-[marquee_60s_linear_infinite_reverse] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row(false)}
          {row(true)}
        </ul>
      </div>
    </section>
  );
}

/** One still turn of the mascot, cut from the logo sprite. */
function MascotTurn({ frame }: { frame: number }) {
  return (
    <span aria-hidden className="mx-8 inline-block size-9 shrink-0 overflow-hidden opacity-70 sm:mx-12">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBase("/images/mascot-logo.webp")}
        alt=""
        width={FRAMES * 96}
        height={96}
        loading="lazy"
        className="block h-full max-w-none grayscale"
        style={{ width: `${FRAMES * 100}%`, transform: `translateX(${(-frame * 100) / FRAMES}%)` }}
      />
    </span>
  );
}
