import { withBase } from "@/lib/base";
export const site = {
  name: "Shahzaib",
  fullName: "Shahzaib Ijaz",
  role: "Product Designer for AI & SaaS",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://v0-shahzaibijaz.vercel.app",
  email: "shahzaibijaz191@gmail.com",
  /** The home page title and meta description, as they appear in search results */
  title: "Shahzaib Ijaz | Product Designer for AI & SaaS",
  description:
    "Explore Shahzaib Ijaz’s product design work across multilingual meetings, AI video dubbing, speech analytics and immigration case management.",
  /** A file in /public. Set to null to hide every resume button. */
  cvUrl: withBase("/shahzaib-resume.pdf") as string | null,
  location: "Lahore, Pakistan",
  timeZone: "Asia/Karachi",
  current: { role: "UI/UX Designer", company: "Qorden AI" },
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
  sub: "At Qorden AI, I work on live translation, video dubbing and call review. Sometimes the most important button on the screen is the one that lets you hear the original.",
  facts: ["8+ years in design", "Lahore, Pakistan (UTC+5)", "Open to remote roles"],
  primary: { label: "View case studies", href: "/work" },
  secondary: { label: "View resume", href: "/resume" },
} as const;

/** The closing section of the home page. */
export const hiring = {
  title: "Hiring a product designer?",
  body: "Tell me what your team is building and where you need a hand. I’ll send you the project that comes closest.",
} as const;

/** The featured decision on the home page, in place of a slogan. */
export const featuredDecision = {
  title: "Why I added an extra tap",
  body: [
    "You’ve just uploaded a video to Dubbix. You can see your credit balance, but is it enough to dub this video?",
    "I added a screen that says how many credits this dub will use, before anything is spent. It’s one more tap. If the number is too high, you can go back to the form, where dubbing without lip sync is marked 50% cheaper.",
  ],
  screens: [
    { label: "The form", alt: "The Dubbix dubbing form on a phone, with Lip-sync selected and No Lip-sync marked 50% cheaper" },
    { label: "The extra tap", alt: "An Are You Sure screen on a phone: 34 credits will be used, with a Yes, Proceed button" },
  ],
  link: { label: "See Dubbix on mobile", href: "/work/dubbix-mobile#decision" },
} as const;

/**
 * How I work with AI, on the home page: one real example, the VoiceBridge demo.
 * Taken from how the demo was made on 24 December 2026.
 */
export const withAi = {
  title: "How I work with AI",
  lead: "I designed VoiceBridge for Qordenate. The demo you can try on this site was built with Claude.",
  parts: [
    {
      k: "I decided",
      v: "A guest types one message, then chooses who gets it. They can send it quietly in the chat or have it spoken to the room.",
    },
    {
      k: "Claude did",
      v: "It wrote the code from my design, along with sample lines in nine languages.",
    },
    {
      k: "I changed",
      v: "After the first version, I asked for real text in other languages, a Play button for each person and a language picker.",
    },
  ],
  link: { label: "Try the VoiceBridge demo", href: "/work/qordenate#voicebridge" },
} as const;

export const faqs = [
  {
    q: "What kind of role are you looking for?",
    a: "I’m looking for a senior product design role on an AI or SaaS team. I’m drawn to tools people spend hours in, like a video editor or a case management system. I’m based in Lahore and open to remote roles and contracts.",
  },
  {
    q: "Which project should I start with?",
    a: "If your team builds enterprise software, I’d start with QSAP. You can follow a call from the first flag to a coaching decision. For mobile and desktop work, take a look at Dubbix. For live translation, try Qordenate.",
  },
  {
    q: "What do you take responsibility for on a project?",
    a: "I work out what someone is trying to do, map the steps and build a prototype. Once we’ve agreed on the flow, I design the screens and work through the details with engineering. At Qorden AI, I also built our shared Figma library.",
  },
  {
    q: "How do you work with engineers?",
    a: "I like to walk through what happens when something goes wrong. Take an empty list in QSAP. If a search finds no calls, the analyst can change the filters. If the connection drops, changing the filters won’t help. I specified a different message and action for each case.",
  },
  {
    q: "Have you managed designers?",
    a: "Yes. At Anokhay Digital, I managed three graphic designers. I assigned campaign work and reviewed it before publication. Later, at Market Pro, I mentored junior UI designers.",
  },
  {
    q: "Can you walk us through a project?",
    a: "Of course. Send me the role and a problem your team is working on. I’ll pick a project with a similar challenge and show you where I had to make a trade-off.",
  },
] as const;

/** Content for the recruiter quick view. */
export const quickView = {
  title: "My work in 60 seconds",
  pitch:
    "I’m Shahzaib, a product designer in Lahore. I started in web and graphic design. Today I design software at Qorden AI for people who run multilingual meetings, dub videos and review customer calls.",
  featured:
    "If you have time for one example, open QSAP. Follow a flagged phrase from the transcript to the recording. You’ll see how a team lead can hear what happened before deciding whether an agent needs coaching.",
  facts: [
    { k: "Experience", v: "8+ years in design" },
    { k: "Now", v: "UI/UX Designer at Qorden AI" },
    { k: "Open to", v: "Remote roles and contract work" },
    { k: "Based in", v: "Lahore, Pakistan (UTC+5)" },
  ],
  skills: [
    "Product design",
    "Interaction design",
    "Prototyping",
    "Workflow mapping",
    "Design systems",
    "Client research",
    "Developer handoff",
  ],
} as const;

/** Work history from the resume, newest first. */
export const experience = [
  {
    years: "2025–Present",
    from: 2025,
    role: "UI/UX Designer",
    company: "Qorden AI",
    body: "I design web and mobile tools for multilingual meetings, voice translation, dubbing and call review. I work with engineers on how the interfaces behave, including what happens when a search comes back empty or a connection drops.",
  },
  {
    years: "June–August 2026",
    from: 2026,
    role: "Product Designer (Contract)",
    company: "HOF Global",
    body: "Alongside my role at Qorden AI, I designed a CRM for an immigration consultancy. I brought client conversations and document checks into one record and designed a deadline monitor for managers.",
  },
  {
    years: "2022–2025",
    from: 2022,
    role: "Senior UI/UX Designer",
    company: "Market Pro",
    body: "I designed onboarding flows, dashboards and websites for clients. I also led the agency’s rebrand and website redesign, and mentored junior UI designers.",
  },
  {
    years: "2020–2022",
    from: 2020,
    role: "Lead Graphic Designer",
    company: "Anokhay Digital",
    body: "I managed three graphic designers. I assigned campaign work, reviewed it before publication and introduced templates for the pieces we produced regularly.",
  },
  {
    years: "2018–2020",
    from: 2018,
    role: "Graphic Designer",
    company: "Al Badar M/S",
    body: "I took brand identities, presentations and print materials from the first client brief through to final artwork.",
  },
  {
    years: "2017–2018",
    from: 2017,
    role: "UI Designer",
    company: "Delta Tech",
    body: "I worked with front-end developers on responsive websites, reusable components and icon sets.",
  },
] as const;

export const education = [
  { title: "BS Computer Science", place: "Virtual University of Pakistan", years: "2017–2021" },
  { title: "Certification in UI/UX Design Principles, Research & Practice", place: "Lahore University of Management Sciences (LUMS)", years: "2025" },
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
