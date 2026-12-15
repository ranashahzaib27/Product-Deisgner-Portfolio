import type { MetadataRoute } from "next";
import { caseStudies } from "@/lib/projects";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, priority: 1 },
    ...caseStudies.map((p) => ({ url: `${site.url}/work/${p.slug}`, priority: 0.8 })),
    { url: `${site.url}/work`, priority: 0.9 },
    { url: `${site.url}/shots`, priority: 0.7 },
    { url: `${site.url}/resume`, priority: 0.9 },
    { url: `${site.url}/privacy`, priority: 0.2 },
  ];
}
