"use client";

import { DownloadSimple } from "@phosphor-icons/react";
import Link from "next/link";
import { ArrowChip } from "@/components/ui/ArrowChip";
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
          className="button-md inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-black transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--ink-hover)]"
        >
          <DownloadSimple size={18} aria-hidden />
          Download resume (PDF)
        </a>
      )}
      <Link
        href={workHref}
        className="button-md inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 bg-surface-2 px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
      >
        View case studies
        <ArrowChip />
      </Link>
    </div>
  );
}
