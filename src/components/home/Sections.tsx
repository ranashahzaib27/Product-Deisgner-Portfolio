import Image from "next/image";
import { ArrowRight, Browser, Eye, Package, PenNib } from "@phosphor-icons/react/ssr";
import portrait from "@/assets/images/portrait.webp";
import { Counter } from "@/components/ui/Counter";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site, tagline } from "@/lib/site";
import { WordReveal } from "./WordReveal";

/* ---------------------------------------------------------------- */

export function Tagline() {
  const lines = ["Clear beats clever.", "If people can see", "what to do next,", "the design is working."];
  if (lines.join(" ") !== tagline) throw new Error("Tagline lines are out of sync with lib/site.ts");
  return (
    <section aria-label="Design principle" className="mx-auto max-w-6xl px-6 flex min-h-[80vh] items-center py-24">
      <WordReveal lines={lines} className="heading-3 sm:heading-2 lg:heading-1 max-w-[680px]" />
    </section>
  );
}

/* ---------------------------------------------------------------- */

const services = [
  {
    icon: PenNib,
    title: "UX and UI design",
    body: "Clear flows and calm interfaces for AI and SaaS products, from mobile apps to team dashboards.",
  },
  {
    icon: Browser,
    title: "Web design",
    body: "Results first websites that show proof early and turn visitors into enquiries.",
  },
  {
    icon: Eye,
    title: "Visual communication",
    body: "Visuals that carry a message at a glance and tell the story behind a product.",
  },
  {
    icon: Package,
    title: "Branding and packaging",
    body: "Identities and packaging that pair heritage with modern type and hold up on the shelf.",
  },
];

export function WhatIBring() {
  return (
    <section aria-labelledby="bring-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="bring-title"
        title="What I bring"
        intro="8+ years across product, UI and brand design, so the interface, the website and the identity speak with one voice."
      />
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 0.08} className="rounded-3xl border border-surface-3 bg-surface-1 p-6">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-3">
              <s.icon size={22} aria-hidden />
            </span>
            <h3 className="heading-6 mt-8">{s.title}</h3>
            <p className="body-6 mt-2 text-muted">{s.body}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- */

const steps = [
  {
    title: "Research",
    body: "Study competitors, map the current workflow and talk to the people who use it, to find out what they actually need.",
  },
  {
    title: "Strategy",
    body: "Turn the findings into one clear insight and decide what people should see first.",
  },
  {
    title: "Design and deliver",
    body: "Flows, interface and design system, refined until the next step is obvious, then handed over ready to build.",
  },
];

export function HowIWork() {
  return (
    <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading id="how-title" title="How I work" intro="The same three steps behind Dubbix, Qordenate and Market Pro." />
      <ol className="mt-12 grid gap-3 md:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 0.08} className="flex flex-col rounded-3xl border border-surface-3 p-6">
            <span
              aria-hidden
              className="title-3 inline-flex size-11 items-center justify-center rounded-full bg-white text-black tabular-nums"
            >
              {i + 1}
            </span>
            <h3 className="heading-5 mt-8">
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h3>
            <p className="body-3 mt-2 text-muted">{s.body}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------------- */

const results = [
  { value: 320, suffix: "%", label: "more contact form submissions" },
  { value: 5, suffix: "×", label: "more qualified leads" },
  { value: 90, suffix: "%", label: "lower bounce rate" },
  { value: 40, suffix: "%", label: "faster sales cycle" },
];

export function MarketProResults() {
  return (
    <section aria-labelledby="results-title" className="mx-auto max-w-6xl px-6 py-24">
      <Reveal className="rounded-3xl border border-surface-3 bg-black p-6 sm:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[680px]">
            <p className="caption-1 inline-flex items-center gap-2 rounded-full bg-marketpro px-3 py-1 text-black">
              Market Pro, 2023 to 2024
            </p>
            <h2 id="results-title" className="heading-4 sm:heading-3 lg:heading-2 mt-6">
              Results first, from the first scroll
            </h2>
            <p className="body-3 mt-4 text-muted">
              A generic agency site became bold black and white, with proof shown before services. Here is what changed.
            </p>
          </div>
          <MagneticButton href="/work/marketpro" variant="secondary">
            Read the case study
            <ArrowRight size={18} aria-hidden />
          </MagneticButton>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {results.map((r) => (
            <div key={r.label} className="flex flex-col-reverse rounded-2xl bg-surface-1 p-4 sm:p-6">
              <dt className="body-6 mt-2 text-muted">{r.label}</dt>
              <dd className="heading-4 sm:heading-2 text-marketpro">
                <Counter value={r.value} suffix={r.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

/* ---------------------------------------------------------------- */

export function About() {
  return (
    <section aria-labelledby="about-title" id="about" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center">
        <Reveal className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-1">
          <Image
            src={portrait}
            alt="Portrait of Shahzaib Ijaz in glasses and a padded jacket, in black and white"
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover"
            placeholder="blur"
          />
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="about-title" className="heading-4 sm:heading-3 lg:heading-2">
            About
          </h2>
          <div className="body-3 mt-6 max-w-[680px] space-y-4 text-muted">
            <p>
              I&rsquo;m Shahzaib Ijaz, a senior product designer in Lahore with 8+ years of experience and a computer
              science degree. I lead product design for Qorden AI&rsquo;s multilingual voice and accessibility products,
              from research and information architecture to prototypes and developer ready specifications.
            </p>
            <p>
              Recent work includes an AI dubbing platform in 100+ languages, multilingual meetings with live translation
              and an AI assisted immigration CRM. Years in brand and graphic design keep the visual craft sharp.
            </p>
          </div>
          <dl className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { k: "Experience", v: "8+ years" },
              { k: "Now", v: "Qorden AI" },
              { k: "Status", v: "Available for work" },
            ].map((f) => (
              <div key={f.k} className="rounded-2xl border border-surface-3 p-4">
                <dt className="caption-2 text-muted">{f.k}</dt>
                <dd className="title-3 mt-1">{f.v}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-8 flex flex-wrap gap-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="body-5 inline-flex min-h-11 items-center rounded-full border border-surface-3 px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
                >
                  {s.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
