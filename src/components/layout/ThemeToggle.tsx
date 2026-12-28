"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { findSecret } from "@/lib/secrets";
import { toggleTheme, useTheme } from "@/lib/theme";

/**
 * Sun in dark mode, moon in light mode: the icon shows where the click takes you.
 *
 * Below it hangs a pull cord, like the lamp on the desk. Pull the bead down
 * and let go, or tap it, and the theme switches. The button stays the way in
 * for keyboards and screen readers; the cord is extra, for hands and mice.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const reduced = useReduced();
  const next = theme === "light" ? "dark" : "light";
  const Icon = theme === "light" ? Moon : Sun;
  const cord = useAnimationControls();

  const flip = () => {
    toggleTheme();
    findSecret("theme");
  };

  /** A tap on the bead: a short tug down, the switch, then it springs back. */
  const tug = async () => {
    if (!reduced) await cord.start({ y: 18, transition: { duration: 0.12, ease: "easeOut" } });
    flip();
    cord.start({ y: 0, transition: { type: "spring", stiffness: 500, damping: 12 } });
  };

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={flip}
        aria-label={`Switch to ${next} theme`}
        className={`relative inline-flex size-11 items-center justify-center overflow-hidden rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 hover:text-fg ${className}`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={theme}
            className="inline-flex"
            initial={reduced ? false : { opacity: 0, y: 12, rotate: -45 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -12, rotate: 45 }}
            transition={{ duration: 0.35, ease }}
          >
            <Icon size={20} aria-hidden />
          </motion.span>
        </AnimatePresence>
      </button>

      {/* The pull cord, hanging from under the switch */}
      <motion.span
        aria-hidden
        data-wire="cord"
        className="absolute top-full left-1/2 flex -translate-x-1/2 flex-col items-center"
        animate={reduced ? undefined : { rotate: [-3, 3, -3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "top center" }}
      >
        <motion.span
          className="flex cursor-grab touch-none flex-col items-center active:cursor-grabbing"
          animate={cord}
          drag={reduced ? false : "y"}
          dragConstraints={{ top: 0, bottom: 36 }}
          dragElastic={0.15}
          dragSnapToOrigin
          dragTransition={{ bounceStiffness: 500, bounceDamping: 12 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 22) flip();
          }}
          // A tap without a drag tugs the cord
          onTap={() => tug()}
        >
          <span className="h-7 w-px bg-muted" />
          <span className="-mt-px size-2.5 rounded-full border border-surface-3 bg-fg shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
          {/* A bigger, invisible target for fingers */}
          <span className="absolute -inset-x-4 -inset-y-1" />
        </motion.span>
      </motion.span>
    </span>
  );
}
