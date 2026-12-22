import { StepArt } from "./StepArt";
import { Fill } from "@/components/ui/Fill";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site, tagline } from "@/lib/site";
import { TaglineText, type Sticker } from "./TaglineText";
import { Portrait } from "./Portrait";

/* ---------------------------------------------------------------- */

/** Labels that drop onto the principle once it has been read. Attitudes, not claims. */
const taglineStickers: Sticker[] = [
  { text: "Users first", x: 90, y: 4, rotate: -6 },
  { text: "Detail obsessed", x: 83, y: 30, rotate: 5 },
  { text: "Fewer clicks", x: 79, y: 56, rotate: -4 },
];

export function Tagline() {
  const lines = ["Clear beats clever.", "If people can see", "what to do next,", "the design is working."];
  if (lines.join(" ") !== tagline) throw new Error("Tagline lines are out of sync with lib/site.ts");
  return (
    <section aria-label="Design principle" className="mx-auto max-w-6xl px-6 py-24">
      <TaglineText lines={lines} stickers={taglineStickers} />
    </section>
  );
}

/* ---------------------------------------------------------------- */

const services = [
  {
    art: "ux" as const,
    title: "Product design",
    body: "Flows, screens and prototypes for AI and SaaS products, on mobile and the web.",
  },
  {
    art: "ai" as const,
    title: "AI interaction design",
    body: "Making AI output easy to check: who is being translated, what a dub will cost, and which moment a score came from.",
  },
  {
    art: "system" as const,
    title: "Design systems",
    body: "Shared components with every state, in light and dark themes, documented so engineers don’t have to guess.",
  },
  {
    art: "web" as const,
    title: "Product websites",
    body: "Websites that explain a complex product in plain words and show the proof before the promise.",
  },
  {
    art: "visual" as const,
    title: "Visual communication",
    body: "Brand identities, presentations and campaign visuals from my years in graphic design. It’s why my screens lead the eye to what matters first.",
  },
];

export function WhatIBring() {
  return (
    <section aria-labelledby="bring-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="bring-title"
        title="What I own"
        intro="The parts of a product I’m responsible for, from the first flow to the files engineers build from."
      />
      {/* Five cards: three then two on wide screens, two by two on tablets with the last across */}
      <ul className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {services.map((s, i) => (
          <Reveal
            as="li"
            key={s.title}
            delay={i * 0.08}
            className={`rounded-3xl border border-surface-3 p-6 ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"} ${
              i === services.length - 1 ? "sm:col-span-2" : ""
            }`}
          >
            <StepArt kind={s.art} />
            <h3 className="heading-6 mt-6">{s.title}</h3>
            <p className="body-6 mt-2 text-muted">{s.body}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- */

/* ---------------------------------------------------------------- */

/* ---------------------------------------------------------------- */

export function About() {
  return (
    <section aria-labelledby="about-title" id="about" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center">
        <Portrait />
        <Reveal delay={0.08}>
          <h2 id="about-title" className="heading-4 sm:heading-3 lg:heading-2">
            About me
          </h2>
          <div className="body-3 mt-6 max-w-[680px] space-y-4 text-muted">
            <p>
              I&rsquo;m Shahzaib, a product designer based in Lahore. I started out designing websites, spent several
              years in graphic design and led a small creative team before moving into SaaS and AI products.
            </p>
            <p>
              Brand design taught me to ask what someone should notice first. I still ask that question when I design
              software. In a meeting, it might be who&rsquo;s speaking. In an immigration case, it might be the one
              document about to expire.
            </p>
            <p>
              At Qorden AI, I work with product managers and engineers on multilingual meetings, video dubbing and
              speech analytics. <Fill text="I’m {{your seat, for example the only product designer}} in a team of {{N people}}." /> I
              also built the shared Figma library we use across products.
            </p>
          </div>
          <dl className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { k: "Experience", v: "8+ years" },
              { k: "Now", v: "Qorden AI" },
              { k: "Open to", v: "Remote roles" },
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
                  className="body-5 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-surface-3 px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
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
