import { About, Tagline, WhatIBring } from "@/components/home/Sections";
import { HowIWork } from "@/components/home/HowIWork";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { Experience } from "@/components/home/Experience";
import { Hero } from "@/components/home/Hero";
import { RolesIPlay } from "@/components/home/RolesIPlay";
import { Toolkit } from "@/components/home/Toolkit";
import { Playground } from "@/components/home/Playground";
import { WorkList } from "@/components/home/WorkList";
import { LogoRow } from "@/components/home/LogoRow";
import { DeskScene } from "@/components/home/DeskScene";
import { Page } from "@/components/layout/Page";
import { faqs, site } from "@/lib/site";

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.fullName,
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
      <Tagline />
      <About />
      <WhatIBring />
      <RolesIPlay />
      <HowIWork />
      <Toolkit />
      <Playground />
      <Experience />
      <Faq />
      <FinalCta />
    </Page>
  );
}
