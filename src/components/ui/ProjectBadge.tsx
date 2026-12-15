import type { Project } from "@/lib/projects";

/** Letters for a project's badge: its own mark if set, else the initials of its first two words. */
export function badgeLetters(p: Pick<Project, "name" | "mark">) {
  if (p.mark) return p.mark;
  return p.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/** A round monogram in the project's brand colour, shown next to its name. */
export function ProjectBadge({ project: p, size = 32 }: { project: Project; size?: number }) {
  const letters = badgeLetters(p);
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-white/15 font-semibold tracking-tight"
      style={{
        width: size,
        height: size,
        backgroundColor: p.color,
        color: p.onColor === "dark" ? "#000" : "#fff",
        fontSize: Math.round(size * (letters.length > 2 ? 0.3 : 0.38)),
      }}
    >
      {letters}
    </span>
  );
}
