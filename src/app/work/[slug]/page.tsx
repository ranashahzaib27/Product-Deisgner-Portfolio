import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/layout/Page";
import { CaseStudy } from "@/components/work/CaseStudy";
import { caseStudies, getProject } from "@/lib/projects";

// Every case study is prerendered from generateStaticParams, so the page is
// static. Unknown slugs block briefly and 404, which is the behaviour we want.
export const instant = false;

export function generateStaticParams() {
  return caseStudies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.name}, ${p.discipline.toLowerCase()}`,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: {
      title: `${p.name} case study`,
      description: p.summary,
      images: [{ url: p.cover.src.src, width: p.cover.src.width, height: p.cover.src.height, alt: p.cover.alt }],
    },
  };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return (
    <Page>
      <CaseStudy project={project} />
    </Page>
  );
}
