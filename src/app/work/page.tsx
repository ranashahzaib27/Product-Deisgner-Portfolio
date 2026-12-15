import type { Metadata } from "next";
import { WorkList } from "@/components/home/WorkList";
import { Page } from "@/components/layout/Page";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Every product, website and brand Shahzaib designed, with a case study for each.",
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
          All {projects.length} projects: AI products, SaaS apps, dashboards, websites and brands. Each one opens a case study.
        </p>
      </div>
      <WorkList items={projects} page />
    </Page>
  );
}
