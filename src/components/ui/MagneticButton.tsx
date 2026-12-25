"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { forwardRef, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useRichMotion } from "@/lib/hooks";
import { spring } from "@/lib/motion";

type Variant = "primary" | "secondary";
type Size = "md" | "sm";

const base =
  "group relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 py-2 select-none ";

const variants: Record<Variant, string> = {
  primary: "bg-white text-black hover:bg-[var(--ink-hover)]",
  secondary: "bg-transparent text-fg border border-surface-3 hover:bg-surface-2",
};

/** In px: how close the pointer has to come, and how far the button leans at most. Small buttons sit in tight bars. */
const magnet: Record<Size, { reach: number; lean: number }> = {
  md: { reach: 44, lean: 12 },
  sm: { reach: 16, lean: 5 },
};
/** The label leans this much further than the button, which gives it a little depth. */
const LABEL = 0.4;

type Common = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
};

type AsButton = Common & Omit<ComponentProps<"button">, keyof Common | "ref"> & { href?: undefined };
type AsLink = Common & { href: string } & Omit<ComponentProps<"a">, keyof Common | "href" | "ref">;

/**
 * Leans an element towards a mouse that comes near it and springs it back when the
 * mouse leaves. The pull starts at zero where the reach begins and grows from there,
 * so nothing jumps. Mouse only: touch, keyboard and reduced motion never move it.
 */
function useMagnet({ reach, lean }: { reach: number; lean: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const rich = useRichMotion();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, spring.magnet);
  const y = useSpring(ty, spring.magnet);

  useEffect(() => {
    if (!rich) return;
    const rest = () => {
      tx.set(0);
      ty.set(0);
    };
    const move = (e: PointerEvent) => {
      const el = ref.current;
      if (!el || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      // From the button's resting place, not from where the pull has it now
      const dx = e.clientX - (r.left + r.width / 2 - x.get());
      const dy = e.clientY - (r.top + r.height / 2 - y.get());
      const gap = Math.hypot(Math.max(Math.abs(dx) - r.width / 2, 0), Math.max(Math.abs(dy) - r.height / 2, 0));
      if (gap >= reach) return rest();
      const pull = lean * (1 - gap / reach);
      tx.set((dx / (r.width / 2 + reach)) * pull);
      ty.set((dy / (r.height / 2 + reach)) * pull);
    };
    window.addEventListener("pointermove", move, { passive: true });
    // The page can move away from under a still mouse
    window.addEventListener("scroll", rest, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", rest);
      document.documentElement.removeEventListener("pointerleave", rest);
      rest();
    };
  }, [rich, reach, lean, tx, ty, x, y]);

  return { ref, x, y };
}

/**
 * The site's button. It leans towards a nearby mouse, and sinks on press.
 * Renders a Next link when href is set.
 */
export const MagneticButton = forwardRef<HTMLElement, AsButton | AsLink>(function MagneticButton(
  { children, variant = "primary", size = "md", className = "", ...rest },
  ref,
) {
  const { ref: wrap, x, y } = useMagnet(magnet[size]);
  const labelX = useTransform(x, (v) => v * LABEL);
  const labelY = useTransform(y, (v) => v * LABEL);
  const cls = `${base} ${variants[variant]} ${size === "md" ? "button-md" : "button-sm"} m-press ${className}`;
  const inner = (
    <motion.span className="inline-flex items-center gap-2" style={{ x: labelX, y: labelY }}>
      {children}
    </motion.span>
  );

  return (
    <motion.span ref={wrap} data-magnet className="inline-flex" style={{ x, y }}>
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
