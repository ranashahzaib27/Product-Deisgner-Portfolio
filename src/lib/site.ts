import { withBase } from "@/lib/base";
export const site = {
  name: "Shahzaib",
  role: "Product designer",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://shahzaibijaz.vercel.app",
  email: "shahzaibijaz191@gmail.com",
  description:
    "Shahzaib is a product and UX/UI designer with 8+ years of experience, designing AI products at Qorden AI, with a background in brand and graphic design.",
  /** A file in /public. Set to null to hide every resume button. */
  cvUrl: withBase("/shahzaib-resume.pdf") as string | null,
  location: "Lahore, Pakistan",
  timeZone: "Asia/Karachi",
  current: { role: "UI and UX designer", company: "Qorden AI" },
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shahzaibejaz" },
    { label: "X", href: "https://x.com/ranashahzaib27" },
    { label: "Behance", href: "https://www.behance.net/shahzaibejaz" },
    { label: "Instagram", href: "https://www.instagram.com/ranashahzaib12" },
  ],
} as const;

export const hero = {
  heading: ["Design that makes", "the next step obvious"],
  sub: "I’m Shahzaib, a product designer for AI products, with 8+ years of experience. At Qorden AI I design AI dubbing, live translation and speech analytics, and I bring a brand designer’s eye to SaaS, CRMs and dashboards.",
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
  /** One line a recruiter can repeat. Every claim here is backed by the resume and case studies. */
  pitch:
    "Product designer with 8+ years of experience. At Qorden AI I design AI products end to end, from research and flows to the design system and developer handoff.",
  facts: [
    { k: "Experience", v: "8+ years" },
    { k: "Now", v: "UI and UX designer at Qorden AI" },
    { k: "Open to", v: "Full time, contract, freelance and remote" },
    { k: "Based in", v: "Lahore, Pakistan" },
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
    role: "UI and UX designer",
    company: "Qorden AI",
    body: "Design end to end for four AI products: Qorden, qDub, Dubbix and Qordenate. Built the Figma design system that cut design to developer handoff time by about 35%.",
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
    role: "UI and UX designer",
    company: "Market Pro",
    body: "Designed UI, UX and visuals across 10+ client products in SaaS, healthcare, retail and real estate, and mentored junior designers.",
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

/** Products Shahzaib has worked on, shown as a logo row. Files live in /public/images/logos. */
export const productLogos = [
  { name: "Shufti", src: "/images/logos/shufti.svg", width: 495, height: 150 },
  { name: "AML Watcher", src: "/images/logos/aml-watcher.svg", width: 143, height: 27 },
  { name: "Facia", src: "/images/logos/facia.svg", width: 170, height: 48 },
  { name: "Media Watcher", src: "/images/logos/media-watcher.svg", width: 162, height: 28 },
  { name: "The KYB", src: "/images/logos/the-kyb.png", width: 543, height: 138 },
  { name: "MarketPro", src: "/images/logos/marketpro.svg", width: 191, height: 37 },
] as const;
