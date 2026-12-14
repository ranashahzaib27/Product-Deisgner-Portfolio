import type { Project } from "@/lib/projects";

/** Live status, platforms and market, so a reader knows what shipped and where at a glance. */
export function ProjectTags({ project: p, className = "" }: { project: Project; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Status, platforms and market">
      {p.status && (
        <li className="caption-4 inline-flex items-center gap-1.5 rounded-full border border-surface-3 px-2 py-0.5">
          <span aria-hidden className="size-1.5 rounded-full bg-white" />
          {p.status}
        </li>
      )}
      <li className="caption-4 rounded-full bg-surface-3 px-2 py-1">{p.platforms.join(" · ")}</li>
      <li className="caption-4 rounded-full border border-surface-3 px-2 py-0.5">{p.sector}</li>
    </ul>
  );
}
