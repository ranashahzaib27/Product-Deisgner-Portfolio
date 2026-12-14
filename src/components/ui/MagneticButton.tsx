"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import Link from "next/link";
import { forwardRef, useRef, type ComponentProps, type PointerEvent, type ReactNode } from "react";
import { useRichMotion } from "@/lib/hooks";
import { dur, ease, spring } from "@/lib/motion";

type Variant = "primary" | "secondary";

const base =
  "group relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 py-2 select-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";

const variants: Record<Variant, string> = {
  primary: "bg-white text-black hover:bg-[var(--ink-hover)]",
  secondary: "bg-surface-2 text-fg border border-surface-3 hover:bg-surface-3",
};

type Common = {
  children: ReactNode;
  variant?: Variant;
  size?: "md" | "sm";
  className?: string;
  /** Max pull in px */
  strength?: number;
};

type AsButton = Common & Omit<ComponentProps<"button">, keyof Common | "ref"> & { href?: undefined };
type AsLink = Common & { href: string } & Omit<ComponentProps<"a">, keyof Common | "href" | "ref">;

/**
 * Primary button with a magnetic pull on desktop and a 0.98 press state.
 * Renders a Next link when href is set.
 */
export const MagneticButton = forwardRef<HTMLElement, AsButton | AsLink>(function MagneticButton(
  { children, variant = "primary", size = "md", className = "", strength = 8, ...rest },
  ref,
) {
  const rich = useRichMotion();
  const wrap = useRef<HTMLSpanElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, spring.magnet);
  const y = useSpring(my, spring.magnet);

  const onMove = (e: PointerEvent) => {
    if (!rich || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    mx.set(Math.max(-1, Math.min(1, dx)) * strength);
    my.set(Math.max(-1, Math.min(1, dy)) * strength * 0.6);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  const cls = `${base} ${variants[variant]} ${size === "md" ? "button-md" : "button-sm"} ${className}`;
  const inner = (
    <span className="inline-flex items-center gap-2">{children}</span>
  );

  return (
    <motion.span
      ref={wrap}
      className="inline-flex"
      // Framer makes whileTap elements focusable; the inner control already is
      tabIndex={-1}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: dur.press, ease }}
    >
      {"href" in rest && rest.href ? (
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
      )}
    </motion.span>
  );
});
