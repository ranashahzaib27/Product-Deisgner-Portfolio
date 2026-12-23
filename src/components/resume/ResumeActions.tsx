"use client";

import { DownloadSimple } from "@phosphor-icons/react";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { workHref } from "@/lib/links";
import { site } from "@/lib/site";

/** The PDF for anyone who needs a file to forward, and the way into the case studies. */
export function ResumeActions({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {site.cvUrl && (
        <a
          href={site.cvUrl}
          download
          className="button-md inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-black transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#e6e6e6]"
        >
          <DownloadSimple size={18} aria-hidden />
          Download resume (PDF)
        </a>
      )}
      <a
        href={workHref}
        className="button-md inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 bg-surface-2 px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
      >
        View case studies
        <ArrowChip />
      </a>
    </div>
  );
}

/** The closing link on the web resume: opens the contact form. */
export function ResumeContact() {
  const open = useOpenContact();
  return (
    <MagneticButton onClick={open}>
      Ask me about a project
      <ArrowChip tone="dark" />
    </MagneticButton>
  );
}
