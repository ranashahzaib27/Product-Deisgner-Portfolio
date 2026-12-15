import { withBase } from "@/lib/base";
import type { Project } from "@/lib/projects";

/** The product's logo mark in a round chip, shown next to its name. Renders nothing for projects without a logo. */
export function ProjectBadge({ project: p, size = 32 }: { project: Project; size?: number }) {
  if (!p.logo) return null;
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-black/10 bg-white"
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBase(p.logo)}
        alt=""
        width={Math.round(size * 0.6)}
        height={Math.round(size * 0.6)}
        className="object-contain select-none"
        style={{ width: Math.round(size * 0.6), height: Math.round(size * 0.6) }}
        draggable={false}
      />
    </span>
  );
}
