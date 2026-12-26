import type { Metadata } from "next";
import { About, FeaturedDecision } from "@/components/home/Sections";
import { HowIWork } from "@/components/home/HowIWork";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { Experience } from "@/components/home/Experience";
import { Hero } from "@/components/home/Hero";
import { Toolkit } from "@/components/home/Toolkit";
import { Playground } from "@/components/home/Playground";
import { WithAi } from "@/components/home/WithAi";
import { WorkList } from "@/components/home/WorkList";
import { LogoRow } from "@/components/home/LogoRow";
import { DeskScene } from "@/components/home/DeskScene";
import { Page } from "@/components/layout/Page";
import { faqs, site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.fullName,
    image: `${site.url}/images/avatar-3d.png`,
    address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
    worksFor: { "@type": "Organization", name: site.current.company },
    jobTitle: site.role,
    email: `mailto:${site.email}`,
    url: site.url,
    sameAs: site.socials.map((s) => s.href),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    // Only answers without placeholders go into structured data
    mainEntity: faqs
      .filter((f) => !f.a.includes("{{"))
      .map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
  },
];

export default function Home() {
  return (
    <Page>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <LogoRow />
      <DeskScene />
      <WorkList />
      <FeaturedDecision />
      <About />
      <HowIWork />
      <WithAi />
      <Toolkit />
      <Playground />
      <Experience />
      <Faq />
      <FinalCta />
    </Page>
  );
}
