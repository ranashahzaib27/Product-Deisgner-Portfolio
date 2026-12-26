import { projectHref, resumeHref, workHref } from "@/lib/links";
import { featured, projects } from "@/lib/projects";
import { education, experience, productLogos, quickView, site } from "@/lib/site";

/**
 * The knowledge behind the "Ask me" assistant. Every answer is built from content
 * already on the site (lib/site.ts, lib/projects.ts and the process section), so the
 * assistant can never claim something the portfolio does not. Questions are matched
 * to answers by keywords in the browser; no message leaves the page.
 */

export type AnswerLink =
  | { label: string; href: string; external?: boolean }
  | { label: string; action: "contact" };

export type Answer = {
  id: string;
  /** The question as a suggestion chip. */
  q: string;
  /** Words and phrases that point to this answer. Longer phrases weigh more. */
  keys: string[];
  a: string;
  links?: AnswerLink[];
  /** Chips to offer after this answer. */
  next?: string[];
};

const list = (items: readonly string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const current = experience[0];

const base: Answer[] = [
  {
    id: "who",
    q: "Who is Shahzaib?",
    keys: ["who", "about", "introduce", "yourself", "shahzaib", "hello", "hi", "hey", "summary", "background"],
    a: `${site.description} He is based in ${site.location}.`,
    next: ["work", "results", "process"],
  },
  {
    id: "design",
    q: "What does Shahzaib design?",
    keys: ["what does he design", "what does shahzaib design", "designs", "design for", "what kind of work"],
    a: "He designs tools for live translation, video dubbing and call review at Qorden AI. His recent contract work includes a system for managing visa applications at HOF Global.",
    links: [{ label: "Explore VoiceBridge", href: projectHref("qordenate") }],
    next: ["case", "results", "available"],
  },
  {
    id: "case",
    q: "Which case study should I read?",
    keys: ["which case study", "which project", "start with", "read first", "best project", "recommend"],
    a: "For an enterprise dashboard, try QSAP. For an editor that handles several speakers, open Dubbix. If you’re designing a meeting experience, start with VoiceBridge in Qordenate.",
    links: [
      { label: "See the call review flow", href: projectHref("qsap") },
      { label: "Explore VoiceBridge", href: projectHref("qordenate") },
    ],
    next: ["results", "system", "team"],
  },
  {
    id: "system",
    q: "Has he built a design system?",
    keys: ["design system", "component library", "figma library", "components", "built a system"],
    a: "He built Qorden AI’s shared Figma library. He also documented how components behave when data is missing or a connection fails.",
    next: ["team", "case"],
  },
  {
    id: "team",
    q: "Has he led a team?",
    keys: ["led a team", "lead", "leadership", "manage", "managed", "management", "mentor", "mentored", "team lead"],
    a: "He managed three graphic designers at Anokhay Digital and mentored junior UI designers at Market Pro.",
    links: [{ label: "View resume", href: resumeHref }],
    next: ["available", "case"],
  },
  {
    id: "metrics",
    q: "Are there measured results?",
    keys: ["numbers", "metrics", "roi", "adoption", "revenue", "time saved", "kpi", "conversion", "measured", "data"],
    a: "The portfolio shows what changed in the designs. It doesn’t include figures for time saved, adoption or revenue.",
    links: [{ label: "Email Shahzaib", href: `mailto:${site.email}`, external: true }],
    next: ["results", "case"],
  },
  {
    id: "now",
    q: "What does he do now?",
    keys: ["now", "current", "currently", "job", "role", "qorden ai", "company", "position", "today"],
    a: `He is a ${current.role} at ${current.company}, where he designs tools for live translation, video dubbing and call review.`,
    next: ["work", "process", "experience"],
  },
  {
    id: "experience",
    q: "How much experience does he have?",
    keys: ["experience", "years", "history", "career", "worked", "previous", "past", "teams", "companies", "employers", "cv"],
    a: `8+ years, across ${list(experience.map((e) => `${e.company} (${e.years})`))}. He started in UI and graphic design and moved into product design for AI and SaaS.`,
    links: site.cvUrl ? [{ label: "View resume", href: resumeHref }] : undefined,
    next: ["now", "education", "skills"],
  },
  {
    id: "work",
    q: "What has he worked on?",
    keys: ["work", "projects", "portfolio", "case studies", "case study", "products", "built", "designed", "examples", "show"],
    a: `${projects.length} case studies so far. The highlights are ${list(featured.map((p) => `${p.name} (${p.sector.toLowerCase()})`))}. There are also websites and a food brand on the Work page.`,
    links: [{ label: "See all projects", href: workHref }],
    next: ["products", "results", "ai"],
  },
  {
    id: "products",
    q: "Which products has he designed?",
    keys: ["shufti", "aml", "aml watcher", "facia", "media watcher", "clients", "brands", "logos", "companies worked", "products worked", "products designed", "designed for"],
    a: `Products he has worked on include ${list(productLogos.map((l) => l.name))}, alongside the case studies on this site.`,
    links: [{ label: "See all projects", href: workHref }],
    next: ["work", "results"],
  },
  {
    id: "results",
    q: "What changed because of his work?",
    keys: ["results", "impact", "outcomes", "proof", "success", "improve", "improved", "what changed", "difference"],
    a: "In Dubbix, creators see how many credits a dub will use before they spend any, and the form marks the option without lip sync as 50% cheaper. In QSAP, reviewers can match a flagged phrase to the original audio and listen to the exchange.",
    links: [
      { label: "See the extra tap in Dubbix", href: projectHref("dubbix-mobile") },
      { label: "See the call review flow", href: projectHref("qsap") },
    ],
    next: ["metrics", "case", "available"],
  },
  {
    id: "process",
    q: "How does he work?",
    keys: ["process", "approach", "method", "how does he work", "how do you work", "workflow", "steps", "research", "think"],
    a: "He works out what someone is trying to do, maps the steps and builds a prototype. Once the flow is agreed, he designs the screens and works through the details with engineering. The home page shows a few of the decisions behind his screens.",
    next: ["developers", "ai", "tools"],
  },
  {
    id: "ai",
    q: "Has he designed AI products?",
    keys: ["ai", "artificial intelligence", "machine learning", "llm", "agent", "assistant", "dubbing", "translation", "speech", "ocr"],
    a: "Yes, most of his recent work. At Qorden AI he designs AI dubbing (Dubbix), live translation in meetings (Qordenate) and speech analytics (Qorden QSAP). For HOF Global he designed AI document checks with OCR, confidence scores and an assistant that summarises documents.",
    links: [
      { label: "Read the Dubbix case study", href: projectHref("dubbix") },
      { label: "Read the HOF Global CRM case study", href: projectHref("hofcrm") },
    ],
    next: ["results", "process"],
  },
  {
    id: "mobile",
    q: "Does he design mobile apps?",
    keys: ["mobile", "app", "apps", "ios", "android", "huawei", "phone", "responsive"],
    a: "Yes. He designed the Dubbix mobile app alongside its web editor, and Qordenate for desktop and mobile meetings.",
    links: [{ label: "Read the Dubbix case study", href: projectHref("dubbix") }],
    next: ["web", "work"],
  },
  {
    id: "web",
    q: "Does he design websites and brands?",
    keys: ["website", "websites", "web design", "landing", "branding", "brand", "logo", "identity", "packaging", "framer"],
    a: "Yes. Recent websites include Market Pro, The KYB and the Qorden.ai website, and Iran Zameen is a restaurant identity with menus and packaging. The Market Pro redesign moved client work to the top of the homepage.",
    links: [{ label: "Read the Market Pro case study", href: projectHref("marketpro") }],
    next: ["results", "work"],
  },
  {
    id: "skills",
    q: "What are his skills?",
    keys: ["skills", "skill", "strengths", "good at", "specialise", "specialize", "expertise", "services", "offer", "do you do", "can he do"],
    a: `${list(quickView.skills)}.`,
    next: ["tools", "process"],
  },
  {
    id: "tools",
    q: "Which tools does he use?",
    keys: ["tools", "tool", "figma", "software", "adobe", "photoshop", "illustrator", "stack", "prototype"],
    a: "Figma for product design, design systems and developer handoff, Framer for websites and prototypes, and Adobe Photoshop, Illustrator and InDesign for brand, marketing and print.",
    next: ["developers", "skills"],
  },
  {
    id: "developers",
    q: "How does he work with developers?",
    keys: ["work with developers", "with developers", "developers", "developer", "engineers", "engineering", "handoff", "hand off", "design system", "specs", "build"],
    a: "He likes to walk through what happens when something goes wrong. In QSAP, a search with no results and a dropped connection get a different message and action, because changing the filters only helps in the first case.",
    next: ["process", "tools"],
  },
  {
    id: "education",
    q: "What did he study?",
    keys: ["education", "study", "studied", "degree", "university", "certification", "certificate", "lums", "school", "qualified"],
    a: list(education.map((e) => `${e.title}, ${e.place} (${e.years})`)) + ".",
    next: ["experience", "skills"],
  },
  {
    id: "available",
    q: "Is he open to remote work?",
    keys: ["available", "availability", "free", "open to", "freelance", "contract", "full time", "remote", "start", "rate", "rates", "price", "cost", "budget"],
    a: "Yes. Shahzaib is based in Lahore, Pakistan, and is open to remote product design roles and contracts. You can send him the role or project brief by email.",
    links: [{ label: "Email Shahzaib", href: `mailto:${site.email}`, external: true }],
    next: ["contact", "location"],
  },
  {
    id: "location",
    q: "Where is he based?",
    keys: ["where", "location", "based", "country", "city", "lahore", "pakistan", "time zone", "timezone", "time"],
    a: `${site.location}, on Pakistan time (UTC+5).`,
    next: ["available", "contact"],
  },
  {
    id: "contact",
    q: "How do I contact him?",
    keys: ["contact", "email", "reach", "talk", "message", "call", "linkedin", "connect", "get in touch", "hire"],
    a: `Email ${site.email}, or send a message through the contact form. He replies with next steps.`,
    links: [
      { label: "Send a message", action: "contact" },
      { label: "LinkedIn", href: site.socials[0].href, external: true },
    ],
    next: ["available", "work"],
  },
  {
    id: "resume",
    q: "Can I see his resume?",
    keys: ["resume", "cv", "pdf", "download"],
    a: "Yes. The resume page has his full history, education and skills, with a PDF to download.",
    links: [{ label: "View resume", href: resumeHref }],
    next: ["experience", "contact"],
  },
];

/** One answer per project, built from its case study. */
const projectKeys: Record<string, string[]> = {
  dubbix: ["dubbix", "qdub", "video dubbing"],
  qordenate: ["qordenate", "meetings", "meeting"],
  qsap: ["qsap", "speech analytics", "call centre", "call center", "contact centre", "contact center"],
  hofcrm: ["hof", "hof global", "crm", "immigration"],
  marketpro: ["market pro", "marketpro", "agency"],
  thekyb: ["kyb", "the kyb", "verification", "business verification"],
  "qorden-website": ["qorden.ai", "qorden website", "qorden ai website"],
  iranzameen: ["iran zameen", "iranzameen", "food", "persian"],
};

const projectAnswers: Answer[] = projects.map((p) => ({
  id: `p-${p.slug}`,
  q: `Tell me about ${p.name}`,
  keys: projectKeys[p.slug] ?? [p.name.toLowerCase()],
  a: [
    `${p.name}: ${p.summary}`,
    `His role: ${p.role}${p.years ? `, ${p.years}` : ""}.`,
  ]
    .filter(Boolean)
    .join(" "),
  links: [
    { label: `Read the ${p.name} case study`, href: projectHref(p.slug) },
    ...(p.link ? [{ label: `Visit ${p.link.label}`, href: p.link.href, external: true }] : []),
  ],
  next: ["results", "work", "process"],
}));

export const answers: Answer[] = [...base, ...projectAnswers];
export const byId = new Map(answers.map((a) => [a.id, a]));

export const greeting =
  "I can help you find a project, explain a design decision or show you how to contact Shahzaib.";

export const starters = ["design", "case", "results", "system", "team", "available"];

export const fallback: Answer = {
  id: "fallback",
  q: "",
  keys: [],
  a: "I couldn’t find that detail in the portfolio. You can ask Shahzaib by email.",
  links: [{ label: "Email Shahzaib", href: `mailto:${site.email}`, external: true }],
  next: ["work", "process", "contact"],
};

const norm = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9.+ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;

/** The best answer for a question, or the fallback. Phrases score by word count; project names win ties. */
export function answer(question: string): Answer {
  const text = norm(question);
  let best: Answer | null = null;
  let top = 0;
  for (const a of answers) {
    let score = 0;
    for (const k of a.keys) {
      if (text.includes(norm(k))) score += k.split(" ").length + (a.id.startsWith("p-") ? 0.5 : 0);
    }
    if (score > top) {
      top = score;
      best = a;
    }
  }
  return best ?? fallback;
}
