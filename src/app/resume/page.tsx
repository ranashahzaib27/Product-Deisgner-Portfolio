import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import portrait from "@/assets/images/portrait-3d-color.webp";
import { Page } from "@/components/layout/Page";
import { ResumeActions } from "@/components/resume/ResumeActions";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projectHref } from "@/lib/links";
import { getProject, projects } from "@/lib/projects";
import { resume, roles, skillGroups } from "@/lib/resume";
import { education, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Resume",
  description: `${resume.lead} Experience at Qorden AI, HOF Global and Market Pro.`,
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <Page>
      {/* Intro */}
      <section aria-labelledby="resume-title" className="mx-auto max-w-6xl px-6 pt-28 pb-16 sm:pt-32">
        <div className="grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <Reveal className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-pure-black">
                <Image src={portrait} alt="" sizes="80px" className="size-full scale-[1.9] object-cover [transform-origin:42%_24%]" />
              </span>
              <div>
                <p className="title-2">Shahzaib Ijaz</p>
                <p className="caption-2 text-muted">{site.location}</p>
              </div>
            </div>
            <dl className="grid gap-3">
              {[
                { k: "Now", v: `${site.current.role}, ${site.current.company}` },
                { k: "Open to", v: resume.availability },
                { k: "Languages", v: resume.languages },
              ].map((r) => (
                <div key={r.k}>
                  <dt className="caption-2 text-muted">{r.k}</dt>
                  <dd className="body-5">{r.v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="caption-1 inline-flex items-center gap-2 rounded-full border border-surface-3 bg-surface-1 px-3 py-1">
              <span aria-hidden className="size-2 rounded-full bg-white" />
              Available for work
            </p>
            <h1 id="resume-title" className="heading-3 sm:heading-2 mt-6">
              {resume.title}
            </h1>
            <p className="title-2 mt-6">{resume.lead}</p>
            <div className="body-3 mt-4 max-w-[680px] space-y-4 text-muted">
              {resume.summary.map((s) => (
                <p key={s}>{s}</p>
              ))}
            </div>
            <ResumeActions className="mt-8" />
          </Reveal>
        </div>

        <ul aria-label="Highlights" className="mt-14 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {resume.highlights.map((h, i) => (
            <Reveal as="li" key={h.label} delay={i * 0.06} className="rounded-2xl border border-surface-3 bg-surface-1 p-4 sm:p-6">
              <p className="heading-4 sm:heading-3 tabular-nums">{h.value}</p>
              <p className="body-6 mt-1 text-muted">{h.label}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Experience */}
      <section aria-labelledby="roles-title" className="mx-auto max-w-6xl px-6 py-16">
        <SectionHeading id="roles-title" title="Experience" intro="8+ years, from graphic and brand design to AI products." />
        <ol className="mt-12 divide-y divide-surface-3 border-y border-surface-3">
          {roles.map((r) => (
            <Reveal as="li" key={r.company + r.years} className="grid gap-4 py-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-10">
              <div>
                <p className="title-2">{r.company}</p>
                <p className="caption-2 mt-1 text-muted">
                  {r.years}
                  {r.place ? ` · ${r.place}` : ""}
                </p>
                {r.projects && (
                  <ul aria-label={`Case studies from ${r.company}`} className="mt-4 flex flex-wrap gap-2">
                    {r.projects.map((slug) => {
                      const p = getProject(slug);
                      if (!p) return null;
                      return (
                        <li key={slug}>
                          <Link
                            href={projectHref(slug)}
                            className="caption-4 group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-surface-3 px-3 transition-colors duration-300 hover:bg-surface-2"
                          >
                            <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
                            {p.name}
                            <ArrowChip className="scale-90" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="heading-6">{r.role}</h3>
                <ul className="mt-3 space-y-2">
                  {r.bullets.map((b) => (
                    <li key={b} className="body-5 flex gap-3 text-muted">
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-surface-3" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Skills */}
      <section aria-labelledby="skills-title" className="mx-auto max-w-6xl px-6 py-16">
        <SectionHeading id="skills-title" title="Skills" intro="What I do, grouped the way teams usually hire for it." />
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g, i) => (
            <Reveal as="li" key={g.title} delay={Math.min(i * 0.05, 0.3)} className="rounded-3xl border border-surface-3 bg-surface-1 p-6">
              <h3 className="title-3">{g.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <li key={s} className="caption-4 rounded-full bg-surface-3 px-2 py-1">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Education */}
      <section aria-labelledby="edu-title" className="mx-auto max-w-6xl px-6 py-16">
        <SectionHeading id="edu-title" title="Education" />
        <ul className="mt-12 grid gap-3 sm:grid-cols-2">
          {education.map((e) => (
            <Reveal as="li" key={e.title} className="rounded-3xl border border-surface-3 bg-surface-1 p-6">
              <p className="caption-2 text-muted">{e.years}</p>
              <h3 className="title-2 mt-2">{e.title}</h3>
              <p className="body-5 mt-1 text-muted">{e.place}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Selected projects */}
      <section aria-labelledby="projects-title" className="mx-auto max-w-6xl px-6 pt-16 pb-24">
        <SectionHeading id="projects-title" title="Selected projects" intro="AI products, SaaS, CRMs and brands, each with the full story." />
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={Math.min(i * 0.05, 0.3)}>
              <Link
                href={projectHref(p.slug)}
                className="group flex h-full flex-col rounded-3xl border border-surface-3 bg-surface-1 p-3 transition-colors duration-300 hover:bg-surface-2"
              >
                <span className="relative block aspect-[16/10] overflow-hidden rounded-2xl">
                  <Image
                    src={p.cover.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                    placeholder="blur"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex flex-1 flex-col px-2 pt-4 pb-2">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="title-4">{p.name}</span>
                    <span className="caption-2 text-muted">{p.sector}</span>
                  </span>
                  <span className="body-5 mt-2 text-muted">{p.headline}</span>
                  <span className="button-sm mt-auto inline-flex items-center gap-2 pt-4">
                    Read case study
                    <ArrowChip />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
        <div className="mt-16 flex flex-col items-start gap-6 rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="heading-5 sm:heading-4">Hiring, or building something?</h2>
            <p className="body-3 mt-2 text-muted">Send a short note, or take the PDF to share with your team.</p>
          </div>
          <ResumeActions />
        </div>
      </section>
    </Page>
  );
}
