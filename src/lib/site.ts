export const site = {
  name: "Shahzaib Ijaz",
  role: "Senior product designer",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://shahzaibijaz.vercel.app",
  email: "shahzaibijaz191@gmail.com",
  description:
    "Shahzaib Ijaz is a senior product designer with 8+ years of experience, leading product design for AI products at Qorden AI, with a background in brand and graphic design.",
  /** A file in /public. Set to null to hide every resume button. */
  cvUrl: "/shahzaib-ijaz-resume.pdf" as string | null,
  location: "Lahore, Pakistan",
  timeZone: "Asia/Karachi",
  current: { role: "Lead product designer", company: "Qorden AI" },
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shahzaibejaz" },
    { label: "X", href: "https://x.com/ranashahzaib27" },
    { label: "Behance", href: "https://www.behance.net/shahzaibejaz" },
    { label: "Instagram", href: "https://www.instagram.com/ranashahzaib12" },
  ],
} as const;

export const hero = {
  heading: ["Design that makes", "the next step obvious"],
  sub: "I’m Shahzaib Ijaz, a senior product designer with 8+ years of experience and a computer science degree. I lead product design for AI products at Qorden AI, and design SaaS, CRMs and dashboards with a brand designer’s eye.",
  cta: "Start a project",
} as const;

export const tagline =
  "Clear beats clever. If people can see what to do next, the design is working.";

export const faqs = [
  {
    q: "What kind of projects do you take on?",
    a: "Product design for AI and SaaS products, CRMs and dashboards, plus websites and brand identities. Recent work spans AI dubbing and translation, multilingual meetings, speech analytics and an immigration CRM.",
  },
  {
    q: "Are you available for new work?",
    a: "Yes. I’m open to full time, contract, freelance and remote work, from Lahore, Pakistan.",
  },
  {
    q: "Can you design for mobile apps as well as the web?",
    a: "Yes. Dubbix shipped as an app on iOS, Android and Huawei alongside a web platform for teams, and Qordenate was designed for desktop and mobile meetings.",
  },
  {
    q: "Which tools do you use?",
    a: "Figma for product design, design systems and developer handoff, Framer for websites and prototypes, and Adobe Photoshop, Illustrator and InDesign for brand, marketing and print.",
  },
  {
    q: "How do you work with developers?",
    a: "I deliver annotated, developer ready Figma specifications on a shared design system. At Qorden AI, the system I built cut design to developer handoff time by about 35%.",
  },
  {
    q: "How do we get started?",
    a: "Send a short note about your product, your goal and your timeline through the contact form or by email, and I’ll reply with next steps.",
  },
] as const;

/** Content for the recruiter quick view. Every number comes from a case study. */
export const quickView = {
  facts: [
    { k: "Experience", v: "8+ years" },
    { k: "Now", v: "Lead designer, Qorden AI" },
    { k: "Status", v: "Available for work" },
  ],
  proof: [
    { slug: "marketpro", value: "320%", short: "more enquiries", label: "more contact form submissions after the Market Pro rebrand" },
    { slug: "dubbix", value: "95%", short: "less production time", label: "less video production time with Dubbix" },
    { slug: "qordenate", value: "97%", short: "translation accuracy", label: "translation accuracy in Qordenate meetings" },
  ],
  skills: [
    "UX research and personas",
    "Information architecture",
    "UI and design systems",
    "Mobile and web apps",
    "Websites",
    "Branding and packaging",
  ],
} as const;

/** Work history from the resume, newest first. */
export const experience = [
  {
    years: "2025 to now",
    from: 2025,
    role: "UI and UX designer, product design lead",
    company: "Qorden AI",
    body: "Lead end to end design for four AI products: Qorden, qDub, Dubbix and Qordenate. Built the Figma design system that cut design to developer handoff time by about 35%.",
  },
  {
    years: "Jun to Aug 2026",
    from: 2026,
    role: "Product designer, contract",
    company: "HOF Global",
    body: "Designed an immigration CRM end to end, including AI document verification with OCR, confidence scores and an assistant that summarises documents.",
  },
  {
    years: "2022 to 2025",
    from: 2022,
    role: "Senior UI and UX designer",
    company: "Market Pro",
    body: "Led UI, UX and visual design across 10+ client products in SaaS, healthcare, retail and real estate, and mentored junior designers.",
  },
  {
    years: "2020 to 2022",
    from: 2020,
    role: "Lead graphic designer",
    company: "Anokhay Digital",
    body: "Led a team of three designers and introduced a template system that cut production turnaround by about 40%.",
  },
  {
    years: "2018 to 2020",
    from: 2018,
    role: "Graphic designer",
    company: "Al Badar M/S",
    body: "Brand identities, marketing collateral and presentation decks, from brief to print ready files.",
  },
  {
    years: "2017 to 2018",
    from: 2017,
    role: "UI designer",
    company: "Delta Tech",
    body: "Responsive web interfaces, component libraries and icon sets, built closely with front end developers.",
  },
] as const;

export const education = [
  { title: "BS Computer Science", place: "Virtual University of Pakistan", years: "2017 to 2021" },
  { title: "Certification in UI and UX design principles, research and practice", place: "LUMS", years: "2025" },
] as const;

export const skillRows = [
  ["Product design", "AI interfaces", "Design systems", "CRMs and dashboards", "User research", "Prototyping"],
  ["Figma", "Framer", "Photoshop", "Illustrator", "InDesign", "Brand identity", "Motion graphics"],
] as const;
