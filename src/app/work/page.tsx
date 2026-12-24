import type { Metadata } from "next";
import { WorkList } from "@/components/home/WorkList";
import { Page } from "@/components/layout/Page";
import { AiExperiments } from "@/components/work/AiExperiments";
import { QuickTour } from "@/components/work/QuickTour";
import Link from "next/link";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Explore eight projects across AI, enterprise software, websites and visual identity.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <Page>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 pt-28 pb-10 sm:pt-32 md:flex-row md:items-end md:justify-between">
        <h1 id="page-title" className="heading-3 sm:heading-2 lg:heading-1">
          Work
        </h1>
        <p className="body-3 max-w-[420px] text-muted">
          For a look at enterprise software, start with QSAP or HOF Global. If you&rsquo;re curious how the same product
          changes from phone to desktop, try Dubbix.
        </p>
      </div>
      <WorkList items={projects} page />
      <QuickTour />
      <AiExperiments />

      <section aria-labelledby="details-title" className="mx-auto max-w-6xl px-6 pb-24">
        <Link
          href="/shots"
          className="group m-lift flex flex-col gap-6 rounded-3xl border border-surface-3 bg-surface-1 p-6 hover:bg-surface-2 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <div className="max-w-[680px]">
            <h2 id="details-title" className="heading-6 sm:heading-5">
              Design gallery
            </h2>
            <p className="body-6 mt-2 text-muted">
              Want to see the screens first? Browse by project and open any design for a closer look.
            </p>
          </div>
          <span className="button-md inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 text-black sm:self-auto">
            Browse the gallery
            <ArrowChip tone="dark" />
          </span>
        </Link>
      </section>
    </Page>
  );
}
