"use client";

import Image, { type ImageProps, type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A skeleton and the content it stands for, in the same grid cell. The content is
 * laid out from the start, so it already sets the size, and it fades in exactly
 * where the skeleton stood. Nothing on the page moves.
 */
export function Handoff({ ready, skeleton, children }: { ready: boolean; skeleton: ReactNode; children: ReactNode }) {
  return (
    <div className="grid">
      <div aria-hidden data-ready={ready} className="handoff-from [grid-area:1/1]">
        <div className="skeleton-pulse">{skeleton}</div>
      </div>
      <div inert={!ready} data-ready={ready} className="handoff-to [grid-area:1/1]">
        {children}
      </div>
    </div>
  );
}

/** Text as bars. It holds the real words, unseen, so the bars wrap line for line as the text will. */
export function SkeletonText({ children }: { children: ReactNode }) {
  return <span className="skeleton-text">{children}</span>;
}

/** Below this, in ms, a picture counts as already there: no skeleton is seen and nothing fades. The CSS delay matches it. */
const INSTANT = 120;

type Props = Omit<ImageProps, "src" | "placeholder" | "onLoad" | "onError"> & {
  src: StaticImageData;
  /** Shown in place of the picture if it cannot be loaded */
  label?: string;
};

/**
 * A picture that arrives through a skeleton in the shape of a screen. The frame keeps
 * its size throughout. A picture that is quick or already in the browser just appears;
 * only one that has to be waited for gets the skeleton and the fade.
 */
export function HandoffImage({ label, ...img }: Props) {
  const [state, setState] = useState<"waiting" | "fading" | "shown" | "failed">("waiting");
  const since = useRef(0);
  useEffect(() => {
    since.current = performance.now();
  }, []);

  return (
    <span className="relative block size-full">
      {state !== "shown" && (
        <span aria-hidden data-ready={state === "fading"} className="handoff-from handoff-late absolute inset-0 block overflow-hidden bg-surface-1">
          {state === "failed" ? (
            <span className="caption-2 flex size-full items-center justify-center p-4 text-center text-muted">
              {label ?? img.alt}
            </span>
          ) : (
            <span className="skeleton-pulse block size-full">
              <ScreenSkeleton tall={img.src.height > img.src.width} />
            </span>
          )}
        </span>
      )}
      <span
        data-ready={state === "fading" || state === "shown"}
        className={`relative block size-full ${state === "shown" ? "" : "handoff-to"}`}
        onTransitionEnd={(e) => e.target === e.currentTarget && state === "fading" && setState("shown")}
      >
        {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is required by the props */}
        <Image
          {...img}
          onLoad={() => setState(performance.now() - since.current < INSTANT ? "shown" : "fading")}
          onError={() => setState("failed")}
        />
      </span>
    </span>
  );
}

/** Boxes in the shape of a screen: left, top, width and height, in percent of the picture. */
type Box = readonly [number, number, number, number];
/** An app window: side menu, title, three cards and the main panel */
const windowBoxes: Box[] = [
  [3, 7, 11, 4],
  [3, 18, 9, 3],
  [3, 26, 11, 3],
  [3, 34, 7, 3],
  [3, 42, 10, 3],
  [21, 7, 26, 4],
  [21, 18, 23, 20],
  [47, 18, 23, 20],
  [73, 18, 23, 20],
  [21, 45, 75, 48],
];
/** A phone screen: title, picture, two lines of text and a card */
const phoneBoxes: Box[] = [
  [10, 6, 34, 3],
  [10, 14, 80, 34],
  [10, 54, 64, 3],
  [10, 61, 46, 3],
  [10, 70, 80, 23],
];

/** The outline of what is coming: an app window for a wide picture, a phone screen for a tall one. */
function ScreenSkeleton({ tall }: { tall: boolean }) {
  return (
    <span className={`relative mx-auto block h-full ${tall ? "max-w-64" : ""}`}>
      {(tall ? phoneBoxes : windowBoxes).map(([x, y, w, h], i) => (
        <span
          key={i}
          className="absolute rounded-md bg-surface-3"
          style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
        />
      ))}
    </span>
  );
}
