"use client";

import { MagnifyingGlass, Sparkle, Stack, Target, TreeStructure, type Icon } from "@phosphor-icons/react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import pointing from "@/assets/images/mascot/pointing.webp";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReduced } from "@/lib/hooks";
import { projectHref } from "@/lib/links";
import { ease } from "@/lib/motion";
import { getProject } from "@/lib/projects";

type Step = {
  title: string;
  body: string;
  icon: Icon;
  methods: string[];
  /** Where the step shows in real work, with the project it links to. */
  proof: string;
  slug: string;
  ai?: boolean;
};

/** Each step is backed by a case study; nothing here is aspirational. */
const steps: Step[] = [
  {
    title: "Research",
    body: "Study competitors, map the workflow and talk to the people who use it, to find what is actually broken.",
    icon: MagnifyingGlass,
    methods: ["Competitive research", "Interviews", "Workflow mapping"],
    proof: "20+ competitor sites reviewed",
    slug: "marketpro",
  },
  {
    title: "Define",
    body: "Turn the findings into one clear insight and one main user, so every screen answers to someone.",
    icon: Target,
    methods: ["Personas", "Key insight", "Scope"],
    proof: "Designed around Natalie, a QA manager",
    slug: "qsap",
  },
  {
    title: "Structure",
    body: "Map the whole product before drawing screens, so navigation still makes sense at the thirteenth module.",
    icon: TreeStructure,
    methods: ["Information architecture", "Story maps", "Flows"],
    proof: "13 areas behind one sidebar",
    slug: "hofcrm",
  },
  {
    title: "Design for AI",
    body: "Design the daily loop first, and make the AI visible and easy to check, so people trust what it does.",
    icon: Sparkle,
    methods: ["Core flows", "AI states", "Accessibility"],
    proof: "Live translation people can see",
    slug: "qordenate",
    ai: true,
  },
  {
    title: "System and handoff",
    body: "Shared components, every state and both themes, handed over in annotated specs that are ready to build.",
    icon: Stack,
    methods: ["Design system", "Specs", "Themes"],
    proof: "About 35% faster handoff",
    slug: "qsap",
  },
];

export function HowIWork() {
  const reduced = useReduced();
  const ref = useRef<HTMLOListElement>(null);
  // The line between the steps draws itself as the row scrolls into view
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 35%"] });
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="how-title"
        title="How I work"
        intro="Not a checklist, a way of thinking. Five steps, each one shown in a real project."
      />

      <div className="relative mt-14">
        {/* Connecting line through the step icons, wide screens only */}
        <div aria-hidden className="absolute top-[42px] right-[10%] left-[10%] hidden h-px bg-surface-3 lg:block">
          <motion.div
            className="h-full origin-left bg-white"
            style={reduced ? undefined : { scaleX: line }}
          />
        </div>

        <motion.ol
          ref={ref}
          className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
          initial={reduced ? false : "hidden"}
          whileInView="shown"
          viewport={{ once: true, amount: 0.2 }}
          variants={{ shown: { transition: { staggerChildren: 0.08 } } }}
        >
          {steps.map((s, i) => (
            <motion.li
              key={s.title}
              variants={{
                hidden: { opacity: 0, y: 32 },
                shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
              }}
              className={`relative flex flex-col rounded-3xl border p-5 ${
                s.ai ? "border-white/40 bg-surface-2" : "border-surface-3 bg-surface-1"
              }`}
            >
              {s.ai && (
                <Image
                  src={pointing}
                  alt=""
                  aria-hidden
                  sizes="72px"
                  className="pointer-events-none absolute -top-14 right-2 h-16 w-auto"
                />
              )}

              <div className="flex items-center justify-between">
                <span
                  aria-hidden
                  className={`flex size-11 items-center justify-center rounded-full ${
                    s.ai ? "bg-white text-black" : "bg-surface-3 text-fg"
                  }`}
                >
                  <s.icon size={20} />
                </span>
                {s.ai ? (
                  <span className="caption-4 rounded-full bg-white px-2 py-0.5 text-black">AI</span>
                ) : (
                  <span aria-hidden className="caption-2 tabular-nums text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                )}
              </div>

              <h3 className="heading-6 mt-6">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="body-6 mt-2 text-muted">{s.body}</p>

              <ul aria-label="Methods" className="mt-4 flex flex-wrap gap-1.5">
                {s.methods.map((m) => (
                  <li key={m} className="caption-4 rounded-full bg-surface-3 px-2 py-1">
                    {m}
                  </li>
                ))}
              </ul>

              <Link
                href={projectHref(s.slug)}
                className="group mt-auto flex min-h-11 items-end justify-between gap-2 pt-6"
              >
                <span>
                  <span className="caption-4 block text-muted">In {getProject(s.slug)?.name}</span>
                  <span className="caption-1 block group-hover:underline">{s.proof}</span>
                </span>
                <ArrowChip />
              </Link>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
