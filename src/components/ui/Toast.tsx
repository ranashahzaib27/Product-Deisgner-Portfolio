"use client";

import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { site } from "@/lib/site";

type Tone = "success" | "error";
type Toast = { id: number; message: string; tone: Tone };
type Ctx = { toast: (message: string, tone?: Tone) => void };

const ToastContext = createContext<Ctx>({ toast: () => {} });
export const useToast = () => useContext(ToastContext).toast;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReduced();

  const toast = useCallback((message: string, tone: Tone = "success") => {
    if (timer.current) clearTimeout(timer.current);
    setCurrent({ id: Date.now(), message, tone });
    timer.current = setTimeout(() => setCurrent(null), 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex justify-center px-3"
      >
        <AnimatePresence>
          {current && (
            <motion.div
              key={current.id}
              className="body-5 flex items-center gap-2 rounded-full border border-surface-3 bg-surface-1 px-4 py-3 text-fg shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
              initial={{ opacity: 0, y: reduced ? 0 : 16, scale: reduced ? 1 : 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduced ? 0 : 8, transition: { duration: 0.2, ease } }}
              transition={{ duration: 0.3, ease }}
            >
              {current.tone === "success" ? (
                <CheckCircle size={18} weight="fill" aria-hidden />
              ) : (
                <WarningCircle size={18} weight="fill" aria-hidden />
              )}
              {current.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/** Copies the email address and confirms with a toast. */
export function useCopyEmail() {
  const toast = useToast();
  return useCallback(async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      toast("Email copied");
    } catch {
      toast(`Couldn't copy. The address is ${site.email}`, "error");
    }
  }, [toast]);
}
