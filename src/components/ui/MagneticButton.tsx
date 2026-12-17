"use client";

import Link from "next/link";
import { forwardRef, type ComponentProps, type ReactNode } from "react";

type Variant = "primary" | "secondary";

const base =
  "group relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 py-2 select-none ";

const variants: Record<Variant, string> = {
  primary: "bg-white text-black hover:bg-[var(--ink-hover)]",
  secondary: "bg-transparent text-fg border border-surface-3 hover:bg-surface-2",
};

type Common = {
  children: ReactNode;
  variant?: Variant;
  size?: "md" | "sm";
  className?: string;
  /** No longer used */
  strength?: number;
};

type AsButton = Common & Omit<ComponentProps<"button">, keyof Common | "ref"> & { href?: undefined };
type AsLink = Common & { href: string } & Omit<ComponentProps<"a">, keyof Common | "href" | "ref">;

/**
 * The site's button: steps up a pixel on hover and sinks on press.
 * Renders a Next link when href is set. The name is kept so callers stay put.
 */
export const MagneticButton = forwardRef<HTMLElement, AsButton | AsLink>(function MagneticButton(
  // strength is accepted for older callers and ignored
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  { children, variant = "primary", size = "md", className = "", strength, ...rest },
  ref,
) {
  const cls = `${base} ${variants[variant]} ${size === "md" ? "button-md" : "button-sm"} m-press ${className}`;
  const inner = <span className="inline-flex items-center gap-2">{children}</span>;

  return "href" in rest && rest.href ? (
    <Link ref={ref as React.Ref<HTMLAnchorElement>} className={cls} {...(rest as AsLink)}>
      {inner}
    </Link>
  ) : (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      className={cls}
      {...(rest as Omit<AsButton, keyof Common>)}
    >
      {inner}
    </button>
  );
});
