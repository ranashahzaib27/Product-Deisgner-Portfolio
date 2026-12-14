"use client";

import { DownloadSimple } from "@phosphor-icons/react";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { site } from "@/lib/site";

/** Start a project, and the PDF for anyone who needs a file to forward. */
export function ResumeActions({ className = "" }: { className?: string }) {
  const open = useOpenContact();
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <MagneticButton onClick={open}>
        Start a project
        <ArrowChip tone="dark" />
      </MagneticButton>
      {site.cvUrl && (
        <a
          href={site.cvUrl}
          download
          className="button-md inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 bg-surface-2 px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
        >
          <DownloadSimple size={18} aria-hidden />
          Download PDF
        </a>
      )}
    </div>
  );
}
