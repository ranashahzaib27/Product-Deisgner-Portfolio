"use client";

import { motion } from "framer-motion";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { useReduced } from "@/lib/hooks";
import { useGlide, useHydrated } from "./useGlide";

type Props<K extends string> = {
  /** filter: buttons that narrow a list. tabs: each one shows a panel. choice: one setting out of a few. */
  kind: "filter" | "tabs" | "choice";
  /** What the row is, for screen readers */
  label: string;
  items: readonly { id: K; label: ReactNode }[];
  value: K;
  onChange: (id: K) => void;
  /** The track: its border, background and place on the page */
  className?: string;
  /** How the row is laid out, padding included. The pill's copy of the row uses it too, so the two always line up. */
  layout?: string;
  /** Size and shape of one tab */
  item?: string;
  /** The pill's background and text colour */
  pill?: string;
  pillStyle?: CSSProperties;
  /** The soft pill that follows the mouse */
  ghost?: string;
  radius?: string;
  vertical?: boolean;
  /** For tabs: the id of the panel, and of each tab */
  panelId?: string;
  tabId?: (id: K) => string;
};

const roles = {
  filter: { row: "group", item: undefined },
  tabs: { row: "tablist", item: "tab" },
  choice: { row: "radiogroup", item: "radio" },
} as const;

const steps: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * A row of tabs with one pill that glides between them. The row is drawn twice:
 * once plain, and once on top in the pill's colours, cut down to the pill. So a
 * label changes colour exactly where the pill's edge crosses it, letter by letter.
 * With reduced motion the pill is simply on the chosen tab.
 */
export function GlideTabs<K extends string>({
  kind,
  label,
  items,
  value,
  onChange,
  className = "",
  layout = "flex p-1",
  item = "title-4 inline-flex min-h-11 items-center rounded-full px-4",
  pill = "bg-white text-black",
  pillStyle,
  ghost = "bg-surface-2",
  radius,
  vertical,
  panelId,
  tabId,
}: Props<K>) {
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<K | null>(null);
  const reduced = useReduced();
  // The server's HTML has no measurements yet, so there the chosen tab wears the pill itself
  const ready = useHydrated();
  const pillLayer = useGlide(box, value, radius);
  const ghostLayer = useGlide(box, hover === value || reduced ? null : hover, radius);
  const roving = kind !== "filter";

  const onKeyDown = (e: KeyboardEvent) => {
    if (!roving) return;
    const i = items.findIndex((x) => x.id === value);
    const n = items.length;
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : steps[e.key] ? (i + steps[e.key] + n) % n : -1;
    if (next < 0) return;
    e.preventDefault();
    onChange(items[next].id);
    box.current?.querySelectorAll<HTMLElement>("[data-glide]")[next]?.focus();
  };

  return (
    <div
      ref={box}
      role={roles[kind].row}
      aria-label={label}
      aria-orientation={kind === "tabs" && vertical ? "vertical" : undefined}
      onKeyDown={onKeyDown}
      onPointerLeave={() => setHover(null)}
      className={`relative isolate ${layout} ${className}`}
    >
      <motion.span aria-hidden className={`pointer-events-none absolute inset-0 ${ghost}`} style={ghostLayer} />
      {items.map((x) => {
        const on = x.id === value;
        return (
          <button
            key={x.id}
            type="button"
            data-glide={x.id}
            role={roles[kind].item}
            id={tabId?.(x.id)}
            aria-pressed={kind === "filter" ? on : undefined}
            aria-selected={kind === "tabs" ? on : undefined}
            aria-checked={kind === "choice" ? on : undefined}
            aria-controls={kind === "tabs" ? panelId : undefined}
            tabIndex={roving && !on ? -1 : undefined}
            onClick={() => onChange(x.id)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(x.id)}
            className={`relative ${item} ${
              on && !ready
                ? pill
                : "text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
            }`}
            style={on && !ready ? pillStyle : undefined}
          >
            {x.label}
          </button>
        );
      })}
      {ready && (
        <motion.div
          aria-hidden
          data-glide-pill
          className={`pointer-events-none absolute inset-0 ${layout} ${pill}`}
          style={{ ...pillStyle, ...pillLayer }}
        >
          {items.map((x) => (
            <span key={x.id} className={item}>
              {x.label}
            </span>
          ))}
        </motion.div>
      )}
    </div>
  );
}
