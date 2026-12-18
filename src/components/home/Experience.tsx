import Link from "next/link";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { resumeHref } from "@/lib/links";
import { education, experience, site } from "@/lib/site";

/** Roles in order, newest first, with education below. */
export function Experience() {
  return (
    <section aria-labelledby="experience-title" id="experience" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* Pinned column */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="experience-title" className="heading-4 sm:heading-3 lg:heading-2">
            Experience
          </h2>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href={resumeHref}
              className="button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
            >
              View full resume
              <ArrowChip />
            </Link>
            {site.cvUrl && (
              <a
                href={site.cvUrl}
                download
                className="button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
              >
                Download resume (PDF)
                <ArrowChip direction="up-right" />
              </a>
            )}
          </div>
        </div>

        {/* Roles */}
        <div className="relative pl-8">
          <span aria-hidden className="absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-surface-3" />
          <ol className="space-y-3">
            {experience.map((e) => (
                <li key={e.company + e.years} className="relative">
                <span aria-hidden className="absolute top-7 -left-8 size-3 -translate-x-[5px] rounded-full border-2 border-black bg-white" />
                <div className="rounded-3xl border border-surface-3 p-6">
                    <p className="caption-2 text-muted">{e.years}</p>
                    <h3 className="heading-6 mt-1">{e.role}</h3>
                    <p className="title-3 mt-1 text-muted">{e.company}</p>
                    <p className="body-6 mt-3 text-muted">{e.body}</p>
                  </div>
              </li>
            ))}
          </ol>

          <h3 className="title-2 mt-16">Education</h3>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {education.map((ed) => (
              <li key={ed.title} className="rounded-3xl border border-surface-3 p-6">
                <p className="caption-2 text-muted">{ed.years}</p>
                <p className="title-3 mt-1">{ed.title}</p>
                <p className="body-6 mt-1 text-muted">{ed.place}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
