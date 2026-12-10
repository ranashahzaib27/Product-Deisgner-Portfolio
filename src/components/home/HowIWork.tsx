"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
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


const intro = "The same three steps behind Dubbix, Qordenate and Market Pro.";

export function HowIWork() {
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const reduced = useReduced();
  return (
    <section aria-labelledby="how-title" className={wide && !reduced ? "py-12" : "mx-auto max-w-6xl px-6 py-24"}>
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

/** Frames of the mascot's 360 degree turn, in public/mascot-spin. */
const FRAMES = 72;
/** Full turns over the whole scene. */
const TURNS = 2;
const frameSrc = (i: number) => `/mascot-spin/${String(i).padStart(2, "0")}.webp`;

/**
 * Desktop. The scene holds still while the page scrolls through four
 * chapters: the title, then each step. The mascot turns with the scrollbar,
 * like a 3D object, and crosses to the side opposite the text of each step.
 * Scrubbed, so it runs back on the way up.
 */
function Pinned() {
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const chapters = steps.length + 1;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);

  // Where the mascot stands in each chapter: centred under the title, then opposite each step
  const stops = Array.from({ length: chapters }, (_, i) => i / (chapters - 1));
  const x = useTransform(scrollYProgress, stops, ["0vw", "-22vw", "22vw", "-22vw"]);
  const y = useTransform(scrollYProgress, stops, ["10vh", "0vh", "0vh", "0vh"]);
  const scale = useTransform(scrollYProgress, stops, [0.8, 1, 1, 1]);

  const draw = (v: number) => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const i = Math.min(FRAMES - 1, Math.floor(((v * TURNS) % 1) * FRAMES));
    const img = frames.current[i];
    if (!img?.complete || !img.naturalWidth) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
  };

  useEffect(() => {
    frames.current = Array.from({ length: FRAMES }, (_, i) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = frameSrc(i);
      if (i === 0) img.onload = () => draw(scrollYProgress.get());
      return img;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    draw(v);
    const i = Math.min(chapters - 1, Math.round(v * (chapters - 1)));
    setActive((a) => (a === i ? a : i));
  });

  return (
    <div ref={ref} className="relative" style={{ height: `${chapters * 100}dvh` }}>
      {/* Screen readers get the steps as one list; the scene below is visual only */}
      <h2 id="how-title" className="sr-only">
        How I work
      </h2>
      <ol className="sr-only">
        {steps.map((s) => (
          <li key={s.title}>
            {s.title}: {s.body}
          </li>
        ))}
      </ol>

      <div aria-hidden className="sticky top-0 h-dvh overflow-hidden">
        <motion.div
          className="absolute top-1/2 left-1/2 -mt-[260px] -ml-[260px] size-[520px]"
          style={{ x, y, scale }}
        >
          <canvas ref={canvas} width={720} height={720} className="size-full mix-blend-lighten [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)]" />
        </motion.div>

        <AnimatePresence initial={false} mode="wait">
          {active === 0 ? (
            <motion.div
              key="title"
              className="absolute inset-x-0 top-[14vh] mx-auto max-w-[680px] px-6 text-center"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="heading-4 sm:heading-3 lg:heading-2">How I work</p>
              <p className="body-3 mt-4 text-muted">{intro}</p>
            </motion.div>
          ) : (
            <motion.div
              key={active}
              className={`absolute top-1/2 w-[min(440px,36vw)] -translate-y-1/2 ${
                active % 2 === 1 ? "right-[8vw]" : "left-[8vw]"
              }`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="caption-2 tabular-nums text-muted">
                {String(active).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
              </p>
              <p className="heading-3 mt-4">{steps[active - 1].title}</p>
              <p className="body-3 mt-4 text-muted">{steps[active - 1].body}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
