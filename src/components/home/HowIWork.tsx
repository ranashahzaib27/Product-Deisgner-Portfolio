"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";
import thinking from "@/assets/images/mascot/thinking.webp";
import pointing from "@/assets/images/mascot/pointing.webp";
import jump from "@/assets/images/mascot/jump.webp";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useMediaQuery, useReduced } from "@/lib/hooks";

type Step = { title: string; body: string; pose: StaticImageData };

const steps: Step[] = [
  {
    title: "Research",
    body: "Study competitors, map the current workflow and talk to the people who use it, to find out what they actually need.",
    pose: thinking,
  },
  {
    title: "Strategy",
    body: "Turn the findings into one clear insight and decide what people should see first.",
    pose: pointing,
  },
  {
    title: "Design and deliver",
    body: "Flows, interface and design system, refined until the next step is obvious, then handed over ready to build.",
    pose: jump,
  },
];

/** Scroll per step, as a share of the viewport height. */
const STEP = 60;

const intro = "The same three steps behind Dubbix, Qordenate and Market Pro.";

export function HowIWork() {
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const reduced = useReduced();
  return (
    <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-6 py-24">
      {wide && !reduced ? <Pinned /> : <Cards />}
    </section>
  );
}

/** Phones, tablets and reduced motion: three cards, each with its pose. */
function Cards() {
  return (
    <>
      <SectionHeading id="how-title" title="How I work" intro={intro} />
      <ol className="mt-12 grid gap-3 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="flex flex-col rounded-3xl border border-surface-3 p-6">
            <div className="flex items-end justify-between">
              <span
                aria-hidden
                className="title-3 inline-flex size-11 items-center justify-center rounded-full bg-white text-black tabular-nums"
              >
                {i + 1}
              </span>
              <Image src={s.pose} alt="" aria-hidden sizes="120px" className="h-32 w-auto" />
            </div>
            <h3 className="heading-5 mt-6">
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h3>
            <p className="body-3 mt-2 text-muted">{s.body}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

/**
 * Desktop. The section holds still while the page scrolls through the three
 * steps; the mascot changes pose for each one and leans with the scroll.
 */
function Pinned() {
  const ref = useRef<HTMLDivElement>(null);
  const n = steps.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const lean = useTransform(scrollYProgress, [0, 1], [-5, 5]);
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(n - 1, Math.floor(v * n));
    setActive((a) => (a === i ? a : i));
  });

  const s = steps[active];

  return (
    <div ref={ref} className="relative" style={{ height: `calc(100dvh + ${(n - 1) * STEP}vh)` }}>
      <div className="sticky top-0 flex h-dvh items-center">
        <div className="grid w-full grid-cols-[minmax(0,6fr)_minmax(0,5fr)] items-center gap-10">
          <div>
            <SectionHeading id="how-title" title="How I work" intro={intro} />
            <ol className="mt-12 flex flex-col">
              {steps.map((step, i) => {
                const on = i === active;
                return (
                  <li
                    key={step.title}
                    aria-current={on ? "step" : undefined}
                    className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 border-t border-surface-3 py-6"
                  >
                    <span
                      aria-hidden
                      className={`title-3 inline-flex size-11 items-center justify-center rounded-full tabular-nums transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        on ? "bg-white text-black" : "bg-surface-2 text-muted"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <h3
                        className={`heading-5 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          on ? "text-fg" : "text-muted"
                        }`}
                      >
                        <span className="sr-only">Step {i + 1}: </span>
                        {step.title}
                      </h3>
                      <p className="body-3 mt-2 max-w-[520px] text-muted">{step.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div aria-hidden className="relative flex h-[480px] items-end justify-center">
            <motion.div className="relative h-full w-full" style={{ rotate: lean }}>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={s.title}
                  className="absolute inset-0 flex items-end justify-center"
                  initial={{ opacity: 0, y: 48, scale: 0.86, rotate: -8 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, y: -24, scale: 0.94, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, mass: 0.9 }}
                >
                  <Image src={s.pose} alt="" sizes="400px" className="h-full w-auto object-contain" />
                </motion.div>
              </AnimatePresence>
            </motion.div>
            <span className="caption-2 absolute top-0 right-0 tabular-nums text-muted">
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
