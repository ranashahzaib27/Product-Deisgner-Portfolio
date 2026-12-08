"use client";

import { useEffect, type RefObject } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), [tabindex]:not([tabindex="-1"])';

/**
 * Shared dialog behaviour: locks page scroll, keeps Tab inside the panel,
 * closes on Escape and returns focus to whatever opened it.
 */
export function useDialog(open: boolean, onClose: () => void, panel: RefObject<HTMLElement | null>) {
  const lenis = useLenis();

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const nodes = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prev;
      lenis?.start();
      // Return focus after the exit animation has started
      requestAnimationFrame(() => opener?.focus?.());
    };
  }, [open, onClose, panel, lenis]);
}
