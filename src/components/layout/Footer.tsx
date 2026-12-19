import Link from "next/link";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { site } from "@/lib/site";
import { FooterName } from "./FooterName";
import { ToolsDock } from "./ToolsDock";

const linkedIn = site.socials.find((s) => s.label === "LinkedIn");

export function Footer() {
  return (
    <footer id="site-footer" className="border-t border-surface-3">
      <div className="mx-auto max-w-6xl px-6 pt-12">
        <div className="grid gap-3 sm:grid-cols-2">
          <a
            href={`mailto:${site.email}`}
            className="group m-lift flex min-h-24 items-center justify-between gap-4 rounded-3xl bg-white px-6 py-5 text-black"
          >
            <span className="flex flex-col">
              <span className="caption-2 text-black/70">Email</span>
              <span className="heading-6">Write to me</span>
            </span>
            <ArrowChip tone="dark" direction="up-right" />
          </a>
          {linkedIn && (
            <a
              href={linkedIn.href}
              target="_blank"
              rel="noreferrer"
              className="group m-lift flex min-h-24 items-center justify-between gap-4 rounded-3xl border border-surface-3 bg-surface-1 px-6 py-5 hover:bg-surface-2"
            >
              <span className="flex flex-col">
                <span className="caption-2 text-muted">LinkedIn</span>
                <span className="heading-6">Message me on LinkedIn</span>
              </span>
              <ArrowChip direction="up-right" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <p className="caption-1 text-muted">Tools I use</p>
          <ToolsDock tools={site.tools} />
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="title-3">{site.fullName}</p>
          <p className="body-6 mt-1 text-muted">{site.role}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href={`mailto:${site.email}`}
            className="body-3 inline-flex min-h-11 items-center break-all text-fg underline decoration-surface-3 underline-offset-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:decoration-white"
          >
            {site.email}
          </a>
          <CopyEmailButton />
          </div>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <ul className="flex flex-wrap gap-x-6">
            {/* LinkedIn sits in the line below, with the other contact links */}
            {site.socials.filter((s) => s.label !== "LinkedIn").map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="body-5 group inline-flex min-h-11 min-w-11 items-center gap-2 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
                >
                  {s.label}
                  <ArrowChip direction="up-right" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="caption-2 flex flex-wrap items-center gap-x-6 text-muted">
            <span>© 2026 {site.fullName}</span>
            <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center hover:text-fg">
              Contact
            </a>
            {linkedIn && (
              <a href={linkedIn.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center hover:text-fg">
                LinkedIn
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-fg">
              Privacy
            </Link>
          </div>
        </div>
      </div>
      <FooterName name={site.name} />
    </footer>
  );
}
