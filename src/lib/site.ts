export const site = {
  name: "Shahzaib Ijaz",
  role: "Senior product and graphic designer",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://shahzaibijaz.vercel.app",
  email: "shahzaibijaz191@gmail.com",
  description:
    "Shahzaib Ijaz is a senior product and graphic designer with 7+ years of experience in minimal, user centred design across AI, SaaS, web, branding and packaging.",
  /** Set to a file in /public (for example "/shahzaib-ijaz-cv.pdf") to show a CV button. */
  cvUrl: null as string | null,
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shahzaibejaz" },
    { label: "X", href: "https://x.com/ranashahzaib27" },
    { label: "Instagram", href: "https://www.instagram.com/ranashahzaib12" },
  ],
} as const;

export const hero = {
  heading: ["Design that makes", "the next step obvious"],
  sub: "I’m Shahzaib Ijaz, a senior product and graphic designer with 7+ years of experience. I design minimal, user centred products across AI, SaaS, web, branding and packaging.",
  cta: "Start a project",
} as const;

export const tagline =
  "Clear beats clever. If people can see what to do next, the design is working.";

export const faqs = [
  {
    q: "What kind of projects do you take on?",
    a: "Product design for AI and SaaS products, websites, brand identities and packaging. Recent work spans an AI video dubbing platform, a multilingual meeting platform, an agency rebrand and Persian cuisine packaging.",
  },
  {
    q: "Are you available for new work?",
    a: "Yes, I’m currently available for work. {{engagement types, for example freelance, contract or full time}}",
  },
  {
    q: "Can you design for mobile apps as well as the web?",
    a: "Yes. Dubbix shipped as an app on iOS, Android and Huawei alongside a web platform for teams, and Qordenate was designed for desktop and mobile meetings.",
  },
  {
    q: "Which tools do you use?",
    a: "{{tools}}",
  },
  {
    q: "How long does a project usually take?",
    a: "It depends on scope. {{typical timeline for a website, a product and a brand identity}}",
  },
  {
    q: "How do we get started?",
    a: "Send a short note about your product, your goal and your timeline through the contact form or by email. {{reply time}}",
  },
] as const;

/** Content for the recruiter quick view. Every number comes from a case study. */
export const quickView = {
  facts: [
    { k: "Experience", v: "7+ years" },
    { k: "Focus", v: "AI, SaaS, web and brand" },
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
