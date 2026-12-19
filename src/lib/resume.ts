/**
 * The web resume. Every line comes from the resume PDF (public/shahzaib-resume.pdf;
 * scripts/resume-pdf.py builds it), reworded only to follow the site's writing rules.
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
      "Design four AI products end to end, for multilingual meetings, video dubbing, speech analytics and voice translation: Qordenate, Dubbix, QSAP and qDub, for healthcare, hospitality and business communication clients.",
      "Own the full process across web and mobile: user research, flows, wireframes, interactive prototypes, usability reviews and developer ready Figma specifications.",
      "Built a shared Figma library of typography styles, colours and reusable components for the product team.",
      "Designed the qDub landing page and interactive illustration cards to sharpen the message for enterprise buyers in the GCC and Southeast Asia.",
      "Work with product managers and engineers in an agile workflow across several products at once, and lead brand and marketing visuals so product and marketing share one visual language.",
    ],
  },
  {
    role: "Product Designer (Contract, alongside Qorden AI)",
    company: "HOF Global",
    years: "Jun to Aug 2026",
    projects: ["hofcrm"],
    bullets: [
      "Designed an immigration CRM web app end to end: contacts, deals, pipeline, documents, communication, tasks, calendar and reporting, in light and dark themes.",
      "Designed AI document verification: OCR data extraction, AI confidence scores, automated checks and an assistant that summarises documents and drafts requests.",
      "Designed sales and operations dashboards for pipeline reports, funnel conversion, deal risk, daily team progress and agent attendance.",
      "Brought calls, chat, email, notes and tasks into one activity timeline per client, and designed eligibility and visa case tracking for case managers.",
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
      "Designed SaaS dashboards, onboarding flows, responsive web interfaces and landing pages as lead designer, with structured handoff documentation.",
      "Created brand identity systems and launch visuals, keeping product and brand consistent across channels.",
      "Reviewed and mentored junior designers to keep quality consistent across accounts.",
    ],
  },
  {
    role: "Lead Graphic Designer",
    company: "Anokhay Digital",
    years: "2020 to 2022",
    place: "Lahore",
    bullets: [
      "Introduced reusable templates for recurring campaigns and managed a team of three graphic designers.",
      "Set creative direction, allocated workload and reviewed output for retail, education and healthcare accounts.",
      "Directed brand identity, digital campaign and motion graphics projects.",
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
