import type { Metadata } from "next";
import { Page } from "@/components/layout/Page";
import { ShotsWall } from "@/components/shots/ShotsWall";
import { getAllShots } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Shots",
  description: "Screens from the AI products, SaaS apps, dashboards, websites and brands Shahzaib designed.",
  alternates: { canonical: "/shots" },
};

export default function ShotsPage() {
  const count = getAllShots().length;
  return (
    <Page>
      <section aria-labelledby="shots-title" className="pt-28 pb-24 sm:pt-32">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 md:flex-row md:items-end md:justify-between">
          <h1 id="shots-title" className="heading-3 sm:heading-2 lg:heading-1">
            Portfolio shots
          </h1>
          <p className="body-3 max-w-[360px] text-muted">
            {count} screens from the apps, websites, dashboards and brands I designed. No long reads, just the work.
            Drag, scroll or select any shot.
          </p>
        </div>
        <ShotsWall />
      </section>
    </Page>
  );
}
