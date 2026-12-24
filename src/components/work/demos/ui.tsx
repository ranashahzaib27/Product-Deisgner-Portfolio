"use client";

import type { ReactNode } from "react";

/** The frame every playable piece shares: a question, one line on what to do, the panel, what happened, and the small print. */
export function DemoFrame({
  id,
  title,
  intro,
  outcome,
  action,
  note,
  children,
}: {
  id: string;
  title: string;
  intro: string;
  /** Read out by screen readers each time it changes */
  outcome: ReactNode;
  action?: ReactNode;
  note: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="heading-6">
        {title}
      </h3>
      <p className="body-3 mt-2 max-w-[680px] text-muted">{intro}</p>
      <div className="mt-6">{children}</div>
      <div className="mt-4 flex min-h-24 flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
        <p aria-live="polite" className="body-3 max-w-[560px]">
          {outcome}
        </p>
        {action}
      </div>
      <p className="caption-2 mt-3 max-w-[680px] text-muted">{note}</p>
    </section>
  );
}

/** Two views of the same thing. Plain buttons with a pressed state, so every device draws them. */
export function Switch<T extends string>({
  label,
  value,
  options,
  onChange,
  on,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  /** Classes for the chosen side, in the product's own colour */
  on: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex w-full rounded-full border border-pure-white/15 bg-pure-black/30 p-1 sm:inline-flex sm:w-auto">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`title-4 min-h-11 flex-1 rounded-full px-4 transition-colors duration-200 sm:flex-none ${
            value === o.value ? on : "text-pure-white/80 hover:text-pure-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const outlineButton =
  "button-sm m-press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-surface-3 px-4 whitespace-nowrap hover:bg-surface-3";
