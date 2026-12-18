"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "@phosphor-icons/react";
import Image from "next/image";
import smile from "@/assets/images/faces/smile.webp";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { useReduced } from "@/lib/hooks";
import { dur, ease } from "@/lib/motion";
import { ContactForm } from "./ContactForm";

type Ctx = { open: () => void };
const ContactContext = createContext<Ctx>({ open: () => {} });
export const useContact = () => useContext(ContactContext);

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), [tabindex]:not([tabindex="-1"])';

export function ContactProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const reduced = useReduced();
  const titleId = useId();

  const open = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  // Lock scroll, trap focus and close on Escape while open
  useEffect(() => {
    if (!isOpen) return;
    lenis?.stop();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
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
      document.documentElement.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [isOpen, close, lenis]);

  return (
    <ContactContext.Provider value={{ open }}>
      {children}
      <AnimatePresence onExitComplete={() => returnFocus.current?.focus()}>
        {isOpen && (
          <div className="fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center sm:p-6">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
              onClick={close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur.hover, ease }}
            />
            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              data-lenis-prevent
              className="relative max-h-[calc(100dvh-24px)] w-full max-w-lg overflow-y-auto rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:p-8"
              initial={{ opacity: 0, scale: reduced ? 1 : 0.96, y: reduced ? 0 : 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduced ? 1 : 0.98, y: reduced ? 0 : 8, transition: { duration: 0.25, ease } }}
              transition={{ duration: dur.modal, ease }}
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span aria-hidden className="relative size-12 shrink-0 overflow-hidden rounded-full bg-surface-3">
                    <Image src={smile} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <div>
                    <h2 id={titleId} className="heading-5">
                      Get in touch
                    </h2>
                    <p className="body-6 mt-1 text-muted">
                      Tell me about the role or project and your preferred timeline.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close contact form"
                  className="-mt-2 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 hover:text-fg"
                >
                  <X size={20} aria-hidden />
                </button>
              </div>
              <ContactForm onClose={close} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ContactContext.Provider>
  );
}

/** Any button that opens the contact modal. */
export function useOpenContact() {
  return useContact().open;
}
