"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { findSecret } from "@/lib/secrets";
import { toggleTheme, useTheme } from "@/lib/theme";

/** Sun in dark mode, moon in light mode: the icon shows where the click takes you. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const reduced = useReduced();
  const next = theme === "light" ? "dark" : "light";
  const Icon = theme === "light" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={() => {
        toggleTheme();
        findSecret("theme");
      }}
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
  );
}
