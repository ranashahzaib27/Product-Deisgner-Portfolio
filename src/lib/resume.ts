/**
 * The web resume. Every line comes from the resume PDF (public/shahzaib-resume.pdf;
 * scripts/resume-pdf.py builds it, last rebuilt 22 Dec 2026 as the ATS version),
 * reworded only to follow the site's writing rules.
 * Job titles are kept exactly as they appear in the PDF.
 */

export const resume = {
  title: "Product designer for AI and SaaS products",
  lead: "8+ years designing AI products, SaaS, CRMs and dashboards, from research to developer ready Figma files.",
  summary: [
    "I’m a product designer with 8+ years across visual, UI and product design. At Qorden AI, I design multilingual meetings, video dubbing and call review tools. I also built a shared Figma design system and previously managed a team of three graphic designers.",
    "I own the whole product design process: user research, information architecture, wireframes, prototypes and annotated specifications that developers can build from. Most recently I designed an AI assisted immigration CRM for HOF Global.",
  ],
  highlights: [
    { value: "8+", label: "years of design experience" },
    { value: "4", label: "AI products at Qorden AI" },
    { value: "3", label: "designers on the team I managed" },
    { value: "10+", label: "client products at Market Pro" },
  ],
  languages: "Urdu (native), English (professional)",
  availability: "Full time, contract, freelance and remote",
} as const;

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
    years: "2025 to now",
    place: "Lahore",
    projects: ["dubbix", "qordenate", "qsap"],
    bullets: [
      "Lead design for four AI products in multilingual meetings, video dubbing, speech analytics and voice translation: Qordenate, Dubbix, QSAP and qDub, across web, iOS and Android, for healthcare, hospitality and business communication clients.",
      "Own the full process on each product: UX research, personas, user flows, wireframes, interactive prototypes, usability reviews and developer ready Figma specs.",
      "Built the shared Figma component library of typography, colour styles and reusable components used across Qorden AI products.",
      "Designed the QSAP speech analytics web app end to end: 88 screens across about 30 flows, every error state included, so QA analysts, team leads and managers work in one place in Arabic, English and Urdu.",
      "Designed the Qorden.ai website (25 desktop pages, including four product pages and 11 solution pages) and the qDub landing page for enterprise buyers in the GCC and Southeast Asia.",
      "Work with product managers and engineers in an agile workflow across several products at once, and lead brand and marketing visuals so product and marketing share one visual language.",
    ],
  },
  {
    role: "Product Designer (Contract, alongside Qorden AI)",
    company: "HOF Global",
    years: "Jun to Aug 2026",
    projects: ["hofcrm"],
    bullets: [
      "Designed an AI assisted immigration CRM end to end: 79 screens across 13 areas (contacts, deals, pipeline, documents, communication, tasks, calendar and reporting) plus a full dark theme.",
      "Designed AI document verification: OCR data extraction, AI confidence scores, automated checks that flag missing, unverified and expiring files, and an assistant that summarises documents and drafts requests.",
      "Brought calls, chat, email, notes and tasks into one activity timeline per client, with eligibility assessment and visa case tracking for case managers.",
      "Designed sales and operations dashboards and an SLA view that shows time used against each case deadline, so managers see cases at risk before they breach.",
    ],
  },
  {
    role: "Senior UI/UX Designer",
    company: "Market Pro",
    years: "2022 to 2025",
    place: "Lahore",
    projects: ["marketpro", "iranzameen"],
    bullets: [
      "Led UI, UX and visual design across 10+ client products in SaaS, healthcare, retail, real estate, education and hospitality.",
      "Designed SaaS onboarding flows, dashboards, responsive web apps and landing pages in Figma as lead designer, with structured handoff documentation.",
      "Led the agency’s rebrand and website after reviewing 20+ competitor websites and talking to existing clients, so client results and case studies lead the homepage.",
      "Created brand identity systems and launch visuals for clients, and mentored junior designers to keep quality consistent across accounts.",
    ],
  },
  {
    role: "Lead Graphic Designer",
    company: "Anokhay Digital",
    years: "2020 to 2022",
    place: "Lahore",
    bullets: [
      "Managed a team of three graphic designers: set creative direction, allocated workload and reviewed output for retail, education and healthcare accounts.",
      "Introduced reusable templates for recurring campaigns, and directed brand identity, digital campaign and motion graphics projects.",
    ],
  },
  {
    role: "Graphic Designer",
    company: "Al Badar M/S",
    years: "2018 to 2020",
    place: "Lahore",
    bullets: ["Designed brand identities, marketing collateral and presentation decks for clients across industries, from brief to print ready files."],
  },
  {
    role: "UI Designer",
    company: "Delta Tech",
    years: "2017 to 2018",
    place: "Lahore",
    bullets: [
      "Designed responsive web interfaces, UI component libraries and icon sets for client platforms.",
      "Worked with front end developers on accurate implementation and usability.",
    ],
  },
];

export const skillGroups = [
  {
    title: "Product design and UX",
    items: ["End to end product design", "User research", "Usability testing", "User flows", "Journey mapping", "Information architecture", "Wireframing", "Prototyping", "Interaction design"],
  },
  {
    title: "AI product design",
    items: ["AI SaaS products", "Voice and multilingual AI", "AI dubbing and translation", "Designing for AI output", "Explaining AI value to enterprise users"],
  },
  {
    title: "UI design",
    items: ["SaaS web apps", "CRMs", "Dashboards", "Onboarding", "Responsive and mobile first", "Landing pages", "Typography"],
  },
  {
    title: "Design systems",
    items: ["Component libraries", "Design tokens", "Colour systems", "Annotated specs", "Developer handoff"],
  },
  {
    title: "Brand and visual",
    items: ["Brand identity", "Logo design", "Marketing and social", "Art direction", "Motion graphics"],
  },
  {
    title: "Tools",
    items: ["Figma", "Framer", "Photoshop", "Illustrator", "InDesign"],
  },
] as const;
