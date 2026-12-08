"use client";

import { Plus } from "@phosphor-icons/react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useId, useState } from "react";
import { Fill } from "@/components/ui/Fill";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReduced } from "@/lib/hooks";
import { dur, ease, tLayout } from "@/lib/motion";
import { faqs } from "@/lib/site";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReduced();
  const base = useId();

  return (
    <section aria-labelledby="faq-title" id="faq" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading id="faq-title" title="Questions, answered" intro="The things people usually ask before we start." />
      <LayoutGroup id="faq">
        <ul className="mt-12 flex flex-col gap-3">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            const btn = `${base}-q${i}`;
            const panel = `${base}-a${i}`;
            return (
              <motion.li
                key={f.q}
                layout={reduced ? false : "position"}
                transition={tLayout}
                className="rounded-3xl border border-surface-3 bg-surface-1"
              >
                <h3>
                  <button
                    id={btn}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="title-2 flex min-h-11 w-full items-center justify-between gap-4 rounded-3xl p-6 text-left"
                  >
                    {f.q}
                    <motion.span
                      aria-hidden
                      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-3"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: dur.hover, ease }}
                    >
                      <Plus size={18} />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panel}
                      role="region"
                      aria-labelledby={btn}
                      initial={{ opacity: 0, y: reduced ? 0 : -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.15, ease } }}
                      transition={{ duration: dur.hover, ease }}
                    >
                      <p className="body-3 max-w-[680px] px-6 pb-6 text-muted">
                        <Fill text={f.a} />
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
      </LayoutGroup>
    </section>
  );
}
