import Link from "next/link";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { ProjectBadge } from "@/components/ui/ProjectBadge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projectHref } from "@/lib/links";
import { getProject } from "@/lib/projects";

type Role = {
  role: string;
  /** What the role covers, in a few words */
  covers: string;
  /** What I did in that role, taken from the linked case study */
  example: string;
  slug: string;
};

/** Each role is backed by a case study. Roles with no evidence yet (usability testing, UX writing) are left out. */
const roles: Role[] = [
  {
    role: "UX researcher",
    covers: "Interviews, competitor reviews, personas",
    example: "Talked to Market Pro’s existing clients and learned they chose the agency for results, not fancy words.",
    slug: "marketpro",
  },
  {
    role: "Information architect",
    covers: "Structure, navigation, how screens connect",
    example: "Mapped every QSAP module in a user story map: moments board, calls, QA scorecard and BI dashboards.",
    slug: "qsap",
  },
  {
    role: "Interaction designer",
    covers: "Flows and how the product behaves",
    example: "Turned a single translate button into a line by line editor, so teams fix each speaker’s line before the dub.",
    slug: "dubbix-web",
  },
  {
    role: "UI designer",
    covers: "Screens, layout, type and colour",
    example: "Designed 79 light mode screens across 13 areas of the HOF CRM, plus a full dark theme.",
    slug: "hofcrm",
  },
  {
    role: "Accessibility designer",
    covers: "Making products usable for everyone",
    example: "Put text to speech in the meeting chat, so people can type and be heard in each listener’s language.",
    slug: "qordenate",
  },
  {
    role: "Design systems designer",
    covers: "Components, states and specs",
    example: "Built the shared Figma component library the Qorden AI products are designed on.",
    slug: "qsap",
  },
  {
    role: "End to end product designer",
    covers: "From research to final UI",
    example: "Designed Dubbix as two tiers, an app for creators and Studio for teams, from research to final UI.",
    slug: "dubbix",
  },
  {
    role: "Brand designer",
    covers: "Identity across every touchpoint",
    example: "Carried one Iran Zameen identity across menu, packaging, stationery and print.",
    slug: "iranzameen",
  },
];

/** The UX roles I take on, each with one example from a case study, as an index of rows. */
export function RolesIPlay() {
  return (
    <section aria-labelledby="roles-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading id="roles-title" title="Roles I play" intro="The UX roles I take on, each with an example from a real project." />

      <ul className="mt-12 border-t border-surface-3">
        {roles.map((r) => {
          const p = getProject(r.slug);
          return (
            <li key={r.role} className="border-b border-surface-3">
              <Link
                href={projectHref(r.slug)}
                className="group grid gap-3 rounded-2xl px-3 py-6 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-1 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)_190px] md:items-center md:gap-8 md:px-4"
              >
                <span>
                  <span className="heading-6 block">{r.role}</span>
                  <span className="caption-2 mt-1 block text-muted">{r.covers}</span>
                </span>
                <span className="body-6 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-fg">
                  {r.example}
                </span>
                <span className="flex min-h-11 items-center gap-2 md:justify-end">
                  {p && <ProjectBadge project={p} size={24} />}
                  <span className="caption-1 whitespace-nowrap">{p?.name}</span>
                  <ArrowChip />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
