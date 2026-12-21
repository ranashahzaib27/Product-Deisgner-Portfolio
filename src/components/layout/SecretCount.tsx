"use client";

import { secrets, useSecretCount } from "@/lib/secrets";

/** A quiet tally in the footer. Hidden until the first secret is found, so it never reads as a task. */
export function SecretCount() {
  const n = useSecretCount();
  const total = Object.keys(secrets).length;
  if (n === 0) return null;
  return (
    <span className="inline-flex min-h-11 items-center gap-1.5">
      <span aria-hidden className="flex gap-0.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`size-1.5 rounded-full ${i < n ? "bg-fg" : "bg-surface-3"}`} />
        ))}
      </span>
      {n === total ? "All secrets found" : `${n} of ${total} secrets found`}
    </span>
  );
}
