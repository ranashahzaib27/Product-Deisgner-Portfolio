/**
 * The web resume. Every line comes from the resume PDF (public/shahzaib-resume.pdf;
 * scripts/resume-pdf.py builds it, last rebuilt 23 Dec 2026 from his copy file),
 * reworded only to follow the site's writing rules.
 * Job titles are kept exactly as they appear in the PDF.
 */

export const resume = {
  title: "Product Designer for AI & SaaS",
  lead: "Lahore, Pakistan · Open to remote roles",
  summary: [
    "I have 8+ years of experience in graphic, UI and product design. I’ve worked on SaaS products since 2022. At Qorden AI, I design web and mobile tools for multilingual meetings, dubbing and call review.",
  ],
  highlights: [
    { value: "8+", label: "years of design experience" },
    { value: "4", label: "products I design for at Qorden AI" },
    { value: "3", label: "graphic designers on the team I managed" },
    { value: "10+", label: "client products at Market Pro" },
  ],
  languages: "Urdu (native), English (professional)",
  availability: "Full time, contract, freelance and remote",
} as const;

/** One line per project for the web resume, in the order the projects appear. */
export const selectedWork: Record<string, string> = {
  qordenate: "Speaking in a meeting by typing a message",
  qsap: "Checking a flagged phrase against the recording",
  dubbix: "Pricing a dub on mobile and editing dialogue on the web",
  hofcrm: "Tracking documents and deadlines across visa cases",
  marketpro: "Showing prospective clients relevant work first",
  thekyb: "Checking country coverage before signing up",
  "qorden-website": "Finding a product by name or industry",
  iranzameen: "Carrying a Persian identity across menus and packaging",
};

export type Role = {
  role: string;
  company: string;
  years: string;
  place?: string;
  bullets: string[];
  /** Case studies from this role, by slug. */
  projects?: string[];
};

export const roles: Role[] = [
  {
    role: "UI/UX Designer",
    company: "Qorden AI",
    years: "2025–Present",
    place: "Lahore",
    projects: ["dubbix", "qordenate", "qsap", "qorden-website"],
    bullets: [
      "Design interfaces for Qordenate, Dubbix, Qorden QSAP and qDub across web, iOS and Android.",
      "Designed 88 desktop screens covering about 30 QSAP workflows for contact centre teams working in Arabic, English and Urdu.",
      "Built the shared Figma library and documented component behaviour, including empty and error states.",
      "Worked with another designer, a motion designer and the chief marketing officer on the 25-page desktop site for Qorden.ai.",
    ],
  },
  {
    role: "Product Designer (Contract)",
    company: "HOF Global",
    years: "June–August 2026",
    projects: ["hofcrm"],
    bullets: [
      "Designed an immigration CRM in Figma during a three-month contract alongside my role at Qorden AI.",
      "Created 79 light-mode screens and a dark theme for client records, document checks, follow-ups and deadline tracking.",
      "Designed an agent workspace for daily appointments and a separate view for managers to spot cases at risk.",
    ],
  },
  {
    role: "Senior UI/UX Designer",
    company: "Market Pro",
    years: "2022–2025",
    place: "Lahore",
    projects: ["marketpro", "iranzameen"],
    bullets: [
      "Led UI and visual design for more than 10 client products, including dashboards, onboarding flows and responsive websites.",
      "Reviewed more than 20 agency websites and spoke with clients before leading Market Pro’s rebrand and website redesign.",
      "Mentored junior UI designers and prepared design specifications for developers.",
    ],
  },
  {
    role: "Lead Graphic Designer",
    company: "Anokhay Digital",
    years: "2020–2022",
    place: "Lahore",
    bullets: ["Managed three graphic designers, reviewed campaign artwork and introduced templates for recurring work."],
  },
  {
    role: "Graphic Designer",
    company: "Al Badar M/S",
    years: "2018–2020",
    place: "Lahore",
    bullets: ["Developed brand identities, presentations and print materials from client brief to final artwork."],
  },
  {
    role: "UI Designer",
    company: "Delta Tech",
    years: "2017–2018",
    place: "Lahore",
    bullets: ["Designed responsive websites, components and icons with front-end developers."],
  },
];

export const skillGroups = [
  {
    title: "Core skills",
    items: ["Product design", "Interaction design", "Prototyping", "Workflow mapping", "Design systems", "Client research", "Developer handoff"],
  },
  {
    title: "Tools",
    items: ["Figma", "Framer", "Illustrator", "Photoshop", "InDesign"],
  },
] as const;
