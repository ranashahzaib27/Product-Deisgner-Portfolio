"use client";

import { useState } from "react";
import { FitImage } from "@/components/ui/FitImage";
import type { Shot } from "@/lib/projects";

/**
 * Real screens from the project. The cover rests; moving a mouse across the
 * frame steps through the other screens, left to right, and leaving it
 * brings the cover back. Touch and keyboard users see the cover.
 */
export function ProjectMedia({
  shots,
  color,
  sizes,
  priority = false,
}: {
  shots: Shot[];
  color: string;
  sizes: string;
  priority?: boolean;
}) {
  const [i, setI] = useState(0);
  // The other screens load on the first hover, not with the page
  const [woke, setWoke] = useState(false);
  const many = shots.length > 1;

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!many || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const n = Math.min(shots.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * shots.length)));
    if (!woke) setWoke(true);
    if (n !== i) setI(n);
  };

  return (
    <div
      className="relative size-full overflow-hidden"
      style={{ backgroundColor: color }}
      onPointerMove={onMove}
      onPointerLeave={() => setI(0)}
    >
      {shots.map((shot, n) => (
        <div
          key={n}
          className="absolute inset-0 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ opacity: n === i ? 1 : 0 }}
          aria-hidden={n !== 0}
        >
          {(n === 0 || woke) && (
            <FitImage src={shot.src} alt={n === 0 ? shot.alt : ""} sizes={sizes} priority={priority && n === 0} />
          )}
        </div>
      ))}

      {many && (
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-3 left-3 hidden gap-1 rounded-full bg-pure-black/60 px-2 py-2 [@media(hover:hover)_and_(pointer:fine)]:flex"
        >
          {shots.map((_, n) => (
            <span
              key={n}
              className="h-1 w-4 rounded-full bg-pure-white transition-opacity duration-150"
              style={{ opacity: n === i ? 1 : 0.35 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
