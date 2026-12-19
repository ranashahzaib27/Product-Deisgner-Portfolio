import type { Project } from "@/lib/projects";

/** Two short facts on a project card: what I did on it and what came of it, from the case study itself. */
export function ProjectFacts({ project: p, className = "" }: { project: Project; className?: string }) {
  const facts = [
    { k: "What I do", v: p.role },
    { k: "Outcome", v: p.glance.outcome },
  ];
  return (
    <dl className={`grid gap-px overflow-hidden rounded-2xl border border-surface-3 bg-surface-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] ${className}`}>
      {facts.map((f) => (
        <div key={f.k} className="bg-surface-1 p-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-surface-2">
          <dt className="caption-2 text-muted">{f.k}</dt>
          <dd className="body-6 mt-1">{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}
