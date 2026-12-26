import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/layout/Page";
import { CaseStudy } from "@/components/work/CaseStudy";
import { withBase } from "@/lib/base";
import { caseStudies, getProject } from "@/lib/projects";
import { site } from "@/lib/site";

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
      url: `/work/${p.slug}`,
      type: "article",
      images: [{ url: withBase(`/og/${p.slug}.jpg`), width: 1200, height: 630, alt: `${p.name}: ${p.story?.title ?? p.headline}` }],
    },
  };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const url = `${site.url}/work/${project.slug}`;
  const parent = project.parent ? getProject(project.parent) : undefined;
  const trail = [
    { name: "Work", item: `${site.url}/work` },
    ...(parent ? [{ name: parent.name, item: `${site.url}/work/${parent.slug}` }] : []),
    { name: project.name, item: url },
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })),
    },
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: `${project.name} case study`,
      headline: project.story?.headline ?? project.headline,
      description: project.summary,
      image: `${site.url}/og/${project.slug}.jpg`,
      url,
      author: { "@type": "Person", name: site.fullName, url: site.url },
    },
  ];
  return (
    <Page>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CaseStudy project={project} />
    </Page>
  );
}
