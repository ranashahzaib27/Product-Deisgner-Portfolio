import { withBase } from "@/lib/base";
export const site = {
  name: "Shahzaib",
  fullName: "Shahzaib Ijaz",
  role: "Product Designer for AI & SaaS",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://shahzaibijaz.vercel.app",
  email: "shahzaibijaz191@gmail.com",
  /** The home page title and meta description, as they appear in search results */
  title: "Shahzaib Ijaz | Product Designer for AI & SaaS",
  description:
    "Explore Shahzaib Ijaz’s product design work across multilingual meetings, AI video dubbing, speech analytics and immigration case management.",
  /** A file in /public. Set to null to hide every resume button. */
  cvUrl: withBase("/shahzaib-resume.pdf") as string | null,
  location: "Lahore, Pakistan",
  timeZone: "Asia/Karachi",
  current: { role: "UI & UX Designer", company: "Qorden AI" },
  /** The tools named in the assistant's answer, shown in the footer */
  tools: ["Figma", "Framer", "Adobe Photoshop", "Adobe Illustrator", "Adobe InDesign"],
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shahzaibejaz" },
    { label: "X", href: "https://x.com/ranashahzaib27" },
    { label: "Behance", href: "https://www.behance.net/shahzaibejaz" },
    { label: "Instagram", href: "https://www.instagram.com/ranashahzaib12" },
  ],
} as const;

export const hero = {
  /** One sentence, split where the lines break on wide screens */
  heading: ["I design what happens", "after AI speaks."],
  sub: "At Qorden AI, I design tools that help people follow live translations, fix a line of dubbed dialogue and hear the original recording when AI flags a call.",
  facts: ["8+ years in design", "Lahore, Pakistan", "Open to remote roles"],
  primary: { label: "View case studies", href: "/work" },
  secondary: { label: "View resume", href: "/resume" },
} as const;

/** The closing section of the home page. */
export const hiring = {
  title: "Hiring a product designer?",
  body: "Tell me about the role and the problem your team is working on. I’ll share the project that comes closest.",
} as const;

export const tagline =
  "Clear beats clever. If people can see what to do next, the design is working.";

export const faqs = [
  {
    q: "What kind of role are you looking for?",
    a: "I’m interested in senior product design roles on AI and SaaS teams. I’m based in Lahore, Pakistan, and open to remote and contract opportunities.",
  },
  {
    q: "Which project should I look at first?",
    a: "Start with Qordenate for accessibility and multilingual design. For enterprise software, I’d suggest QSAP or HOF Global. Dubbix shows how I approach the same product on mobile and desktop.",
  },
  {
    q: "What do you own on a project?",
    a: "I map the tasks people need to complete, design and prototype the screens, and prepare specifications for engineering. At Qorden AI, I also built our shared Figma component library.",
  },
  {
    q: "How do you work with engineers?",
    a: "I document what a component does when something changes or goes wrong. For QSAP, that included the difference between a search with no matches and a page that couldn’t load because the connection dropped.",
  },
  {
    q: "Have you led a team?",
    a: "Yes. I managed three designers at Anokhay Digital, where I assigned work and reviewed projects. I also mentored junior designers at Market Pro.",
  },
  {
    q: "Can we arrange a portfolio walkthrough?",
    a: "Yes. Email me the role and what you’d like to explore, and I’ll pick a relevant project to walk through with you.",
  },
] as const;

/** Content for the recruiter quick view. Every number comes from a case study. */
export const quickView = {
  /** One line a recruiter can repeat. Every claim here is backed by the resume and case studies. */
  title: "60-second overview",
  pitch:
    "I’m Shahzaib Ijaz, a product designer in Lahore with 8+ years across visual, UI and product design. At Qorden AI, I design multilingual meetings, dubbing tools and call review software. I’ve also built a shared design system and managed a creative team of three.",
  facts: [
    { k: "Experience", v: "8+ years" },
    { k: "Now", v: "UI & UX Designer at Qorden AI" },
    { k: "Open to", v: "Remote and contract roles" },
    { k: "Based in", v: "Lahore, Pakistan" },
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
    role: "UI & UX Designer",
    company: "Qorden AI",
    body: "I design web and mobile experiences for people working across languages. I map user flows, prototype interactions and document how shared components behave, including when a connection drops or a search comes back empty.",
  },
  {
    years: "Jun to Aug 2026",
    from: 2026,
    role: "Contract Product Designer",
    company: "HOF Global",
    body: "I designed an immigration CRM that brings client conversations, document checks and deadlines into one workspace. I also designed a risk monitor for managers overseeing multiple cases.",
  },
  {
    years: "2022 to 2025",
    from: 2022,
    role: "Senior UI/UX Designer",
    company: "Market Pro",
    body: "I designed SaaS onboarding, dashboards and websites for client teams. I also mentored junior designers and led the agency’s rebrand and website redesign.",
  },
  {
    years: "2020 to 2022",
    from: 2020,
    role: "Lead Graphic Designer",
    company: "Anokhay Digital",
    body: "I managed three designers, assigned projects and reviewed creative work. I introduced reusable templates for recurring campaigns.",
  },
  {
    years: "2018 to 2020",
    from: 2018,
    role: "Graphic Designer",
    company: "Al Badar M/S",
    body: "I designed brand identities, presentations and marketing materials, taking projects from the initial brief through to print.",
  },
  {
    years: "2017 to 2018",
    from: 2017,
    role: "UI Designer",
    company: "Delta Tech",
    body: "I worked with front-end developers on responsive websites, interface components and icon sets.",
  },
] as const;

export const education = [
  { title: "BS Computer Science", place: "Virtual University of Pakistan", years: "2017 to 2021" },
  { title: "Certification in UI and UX design principles, research and practice", place: "LUMS", years: "2025" },
] as const;

/** Products Shahzaib designed, shown as a logo row. Files live in /public/images/logos. */
export const productLogos = [
  { name: "Shufti", src: "/images/logos/shufti.svg", width: 495, height: 150 },
  { name: "AML Watcher", src: "/images/logos/aml-watcher.svg", width: 143, height: 27 },
  { name: "Facia", src: "/images/logos/facia.svg", width: 170, height: 48 },
  { name: "Media Watcher", src: "/images/logos/media-watcher.svg", width: 162, height: 28 },
  { name: "The KYB", src: "/images/logos/the-kyb.png", width: 543, height: 138 },
  { name: "MarketPro", src: "/images/logos/marketpro.svg", width: 191, height: 37 },
] as const;
