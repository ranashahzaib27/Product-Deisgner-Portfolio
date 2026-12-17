"use client";

import { Check, WarningCircle } from "@phosphor-icons/react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReduced } from "@/lib/hooks";
import { ease, tLayout } from "@/lib/motion";

/**
 * Three small, real components that show interaction craft. Each card names
 * the decision behind the motion, the way a design review would.
 */
export function Playground() {
  return (
    <section aria-labelledby="craft-title" id="craft" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="craft-title"
        title="Details I care about"
        intro="Small interactions decide whether a product feels considered. Try these, they are live."
      />
      <ul className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card
          i={0}
          title="State you can follow"
          body="A sliding pill carries your eye to the choice. 300ms, then it settles."
        >
          <Segmented />
        </Card>
        <Card
          i={1}
          title="Feedback at every step"
          body="The button answers on press, shows progress while it works, then says exactly what happened."
        >
          <SaveButton />
        </Card>
        <Card
          i={2}
          title="Errors that help"
          body="Validation waits until you leave the field, then says what is wrong and how to fix it, right where it happened."
        >
          <EmailField />
        </Card>
      </ul>
    </section>
  );
}

function Card({ i, title, body, children }: { i: number; title: string; body: string; children: ReactNode }) {
  return (
    <Reveal as="li" delay={i * 0.08} className="flex flex-col rounded-3xl border border-surface-3 bg-surface-1 p-3">
      <div className="flex min-h-48 items-center justify-center rounded-xl bg-black p-6">{children}</div>
      <div className="p-3 pt-6">
        <h3 className="title-2">{title}</h3>
        <p className="body-6 mt-2 text-muted">{body}</p>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

const views = ["Day", "Week", "Month"] as const;

function Segmented() {
  const [v, setV] = useState<(typeof views)[number]>("Week");
  const reduced = useReduced();
  return (
    <div role="radiogroup" aria-label="Time range" className="flex flex-wrap justify-center rounded-full bg-surface-2 p-1">
      <LayoutGroup id="playground-seg">
        {views.map((x) => {
          const on = v === x;
          return (
            <button
              key={x}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setV(x)}
              className={`title-4 relative inline-flex min-h-11 items-center rounded-full px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                on ? "text-black" : "text-muted hover:text-fg"
              }`}
            >
              {on && (
                <motion.span
                  layoutId="seg-pill"
                  className="absolute inset-0 rounded-full bg-white"
                  transition={reduced ? { duration: 0 } : { ...tLayout, duration: 0.3 }}
                />
              )}
              <span className="relative">{x}</span>
            </button>
          );
        })}
      </LayoutGroup>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SaveButton() {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const reduced = useReduced();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const save = () => {
    if (state !== "idle") return;
    setState("saving");
    timers.current.push(setTimeout(() => setState("saved"), 1100));
    timers.current.push(setTimeout(() => setState("idle"), 2900));
  };

  const label = { idle: "Save changes", saving: "Saving", saved: "Saved" }[state];

  return (
    <motion.button
      type="button"
      onClick={save}
      aria-live="polite"
      aria-busy={state === "saving"}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15, ease }}
      className={`button-md relative inline-flex min-h-11 min-w-40 items-center justify-center gap-2 overflow-hidden rounded-full px-4 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        state === "saved" ? "bg-surface-3 text-fg" : "bg-white text-black"
      }`}
    >
      {state === "saving" && !reduced && (
        <motion.span
          aria-hidden
          className="absolute inset-y-0 left-0 w-full origin-left bg-black/10"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.1, ease }}
        />
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          className="relative inline-flex items-center gap-2"
          initial={{ opacity: 0, y: reduced ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -8 }}
          transition={{ duration: 0.2, ease }}
        >
          {state === "saved" && <Check size={18} weight="bold" aria-hidden />}
          {label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EmailField() {
  const id = useId();
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const reduced = useReduced();
  const error = touched && value.trim() !== "" && !EMAIL_RE.test(value.trim());
  const ok = touched && EMAIL_RE.test(value.trim());

  return (
    <div className="w-full">
      <label htmlFor={id} className="title-4">
        Work email
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type="email"
          inputMode="email"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (touched && EMAIL_RE.test(e.target.value.trim())) setTouched(true);
          }}
          onBlur={() => setTouched(true)}
          aria-invalid={error}
          aria-describedby={error ? `${id}-err` : undefined}
          placeholder="name@company"
          className={`body-3 w-full rounded-xl border bg-surface-2 px-3 py-3 pr-12 text-fg placeholder:text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:outline-none ${
            error ? "border-white" : "border-[var(--field-border)] focus:border-white"
          }`}
        />
        <AnimatePresence>
          {ok && (
            <motion.span
              aria-hidden
              className="absolute top-1/2 right-3 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black"
              initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease }}
            >
              <Check size={14} weight="bold" />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-err`}
            className="caption-2 mt-2 flex items-center gap-2"
            initial={{ opacity: 0, y: reduced ? 0 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease }}
          >
            <WarningCircle size={16} aria-hidden />
            Enter a full email address, like name@company.com
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
