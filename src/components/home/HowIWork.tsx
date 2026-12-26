"use client";

import Link from "next/link";
import { StepArt, type StepArtKind } from "@/components/home/StepArt";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { ParallaxLayer } from "@/components/ui/Parallax";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projectHref } from "@/lib/links";
import { getProject } from "@/lib/projects";

type Step = {
  title: string;
  body: string;
  art: StepArtKind;
  /** The kind of decision, shown under the project name */
  discipline: string;
  /** The case study the decision links to */
  slug: string;
  /** The section of the case study that tells this decision */
  at?: string;
  /** Shown in place of the project name when the decision belongs to the company */
  org?: string;
};

/** Five decisions, each backed by a case study. */
const steps: Step[] = [
  {
    title: "One language choice",
    body: "Someone who joins a meeting in Spanish shouldn’t have to choose Spanish again when they open the chat. I carried the same preference through to captions, messages and the recap.",
    art: "ai",
    discipline: "Interaction design",
    slug: "qordenate",
    at: "language",
  },
  {
    title: "Coaching from the scorecard",
    body: "A team lead reviewing several agents needs to know exactly whose record is open. I put the training action beside each agent’s score.",
    art: "define",
    discipline: "Workflow design",
    slug: "qsap",
    at: "coaching",
  },
  {
    title: "A deadline for each stage",
    body: "Each stage of a visa application has its own deadline. I used a progress bar to show how much of that time has passed.",
    art: "structure",
    discipline: "Information design",
    slug: "hofcrm",
    at: "manager",
  },
  {
    title: "The work came first",
    body: "After reviewing more than 20 agency websites, I asked existing clients what had mattered to them. They wanted examples from businesses like theirs. That changed the order of the homepage.",
    art: "research",
    discipline: "Client research",
    slug: "marketpro",
    at: "work",
  },
  {
    title: "Two reasons for an empty list",
    body: "A search can find nothing. A connection can also drop before any results arrive. I documented both states so people would know whether to change the search or try again.",
    art: "system",
    discipline: "Design systems",
    slug: "qsap",
    org: "Qorden AI",
  },
];

export function HowIWork() {
  return (
    <section
      aria-labelledby="how-title"
      className="mx-auto max-w-6xl px-6 py-24"
    >
      <SectionHeading
        id="how-title"
        title="A few decisions behind the screens"
      />

      <div className="relative mt-14">
        {/* Line through the step icons, wide screens only */}
        <div
          aria-hidden
          className="absolute top-[52px] right-[10%] left-[10%] hidden h-px bg-surface-3 lg:block"
        />

        <ol className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <StepCard key={s.title} step={s} index={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function StepCard({ step: s, index: i }: { step: Step; index: number }) {
  return (
    <li className="relative flex flex-col rounded-3xl border border-surface-3 bg-surface-1 p-5">
      <div className="flex items-center justify-between">
        {/* The drawing drifts, each at its own pace; the words stay still */}
        <ParallaxLayer speed={[14, 24, 18, 26, 16][i % 5]}>
          <StepArt kind={s.art} />
        </ParallaxLayer>
        <span aria-hidden className="caption-2 tabular-nums text-muted">
          {String(i + 1).padStart(2, "0")}
        </span>
      </div>

      <h3 className="heading-6 mt-6">{s.title}</h3>
      <p className="body-6 mt-2 text-muted">{s.body}</p>

      <Link
        href={`${projectHref(s.slug)}${s.at ? `#${s.at}` : ""}`}
        className="group mt-auto flex min-h-11 items-end justify-between gap-2 pt-6"
      >
        <span>
          <span className="caption-4 block text-muted">{s.org ?? getProject(s.slug)?.name}</span>
          <span className="caption-1 block group-hover:underline">{s.discipline}</span>
        </span>
        <ArrowChip />
      </Link>
    </li>
  );
}
