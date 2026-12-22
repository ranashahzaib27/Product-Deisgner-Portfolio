"""Build the résumé PDF.

Usage: python3 scripts/resume-pdf.py OUTPUT.pdf

Needs ReportLab (pip install reportlab).

The layout is made for applicant tracking systems (ATS): A4, one column,
Helvetica, real selectable text, standard section headings, no tables,
columns, icons or images, and plain "Month YYYY" style dates. Portfolio,
email, LinkedIn and Behance are clickable links and also readable as text.

Every line comes from Shahzaib's own resume draft (the Claude Doc
"Shahzaib Ijaz - Product Designer Resume") and the case studies on this
site. Outcome figures he removed from the site on 18 Dec 2026 stay out
until he confirms them.
"""

import sys

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer

# Contact details. Change these in one place.
NAME = "SHAHZAIB IJAZ"
HEADLINE = "Product Designer | UI/UX Designer | AI &amp; SaaS Products"
LOCATION = "Lahore, Pakistan (open to remote)"
PHONE = "+92 304 6826014"
EMAIL = "shahzaibijaz191@gmail.com"
PORTFOLIO = "https://v0-shahzaibijaz.vercel.app"
LINKEDIN = "https://www.linkedin.com/in/shahzaibejaz"
BEHANCE = "https://www.behance.net/shahzaibejaz"

INK = colors.HexColor("#111111")
MUTED = colors.HexColor("#444444")

name = ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=20, leading=24, textColor=INK)
headline = ParagraphStyle("headline", fontName="Helvetica-Bold", fontSize=10.5, leading=14, textColor=INK, spaceBefore=2)
contact = ParagraphStyle("contact", fontName="Helvetica", fontSize=9, leading=12, textColor=MUTED)
section = ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=INK, spaceBefore=10, spaceAfter=3)
body = ParagraphStyle("body", fontName="Helvetica", fontSize=9.5, leading=12.4, textColor=INK, alignment=TA_LEFT)
role = ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=10, leading=13, textColor=INK, spaceBefore=6)
meta = ParagraphStyle("meta", fontName="Helvetica", fontSize=9, leading=12, textColor=MUTED, spaceAfter=2)

SUMMARY = (
    "Product Designer with 8+ years in design and a Computer Science degree, focused on AI and SaaS products: "
    "multilingual video meetings, AI video dubbing, speech analytics and CRMs. At Qorden AI I design four AI products "
    "end to end across web, iOS and Android, from UX research and information architecture to interactive prototypes "
    "and developer-ready Figma specs, and I built the shared Figma component library the product team uses. Most "
    "recently I designed an AI-assisted immigration CRM for HOF Global on contract. A background in brand and visual "
    "design, and leading a team of three graphic designers, adds strong visual craft and clear handoff to product work."
)

SKILLS = [
    ("Product Design &amp; UX", "End-to-end product design, UX research, personas, user story mapping, user flows, information architecture, wireframing, prototyping, usability testing, interaction design, accessibility"),
    ("AI Product Design", "Multilingual and voice interfaces, live captions and translation, AI meeting recaps, AI confidence scores, OCR document verification, AI dubbing workflows, speech analytics"),
    ("UI Design", "SaaS web apps, iOS and Android apps, CRMs, dashboards, onboarding flows, responsive web design, landing pages, light and dark themes, multilingual UI (Arabic, English, Urdu)"),
    ("Design Systems", "Figma component libraries, design tokens, colour and type systems, component documentation, annotated specs, developer handoff"),
    ("Collaboration", "Agile workflow, cross-functional work with product managers and engineers, design reviews, mentoring"),
    ("Brand &amp; Visual Design", "Brand identity, packaging, marketing design, art direction, motion graphics"),
    ("Tools", "Figma, Framer, Adobe Photoshop, Adobe Illustrator, Adobe InDesign"),
]

JOBS = [
    (
        "UI/UX Designer",
        "Qorden AI | Lahore, Pakistan | 2025 \u2013 Present",
        [
            "Lead design for four AI products in multilingual meetings, video dubbing, speech analytics and voice translation (Qordenate, Dubbix, Qorden QSAP, qDub) across web, iOS and Android, for healthcare, hospitality and business communication clients.",
            "Own the full process on each product: UX research, personas, user flows, wireframes, interactive prototypes, usability reviews and developer-ready Figma specs.",
            "Built the shared Figma component library of typography, colour styles and reusable components used across Qorden AI products.",
            "Designed the Qorden QSAP speech analytics web app end to end: 88 screens across about 30 flows, every error state included, giving QA analysts, team leads and managers one workspace in Arabic, English and Urdu.",
            "Designed the Qorden.ai marketing website (25 desktop pages, including four product pages and 11 solution pages) and the qDub landing page for enterprise buyers in GCC and Southeast Asian markets.",
            "Partner with product managers and engineers in an agile workflow across concurrent product workstreams, and lead brand and marketing visuals so product and marketing share one visual language.",
        ],
    ),
    (
        "Product Designer (Contract, alongside Qorden AI)",
        "HOF Global | Jun 2026 \u2013 Aug 2026",
        [
            "Designed an AI-assisted immigration CRM end to end: 79 screens across 13 areas (contacts, deals, pipeline, documents, communication, tasks, calendar and reporting) plus a full dark theme.",
            "Designed AI document verification with OCR data extraction, AI confidence scores, automated checks that flag missing, unverified and expiring files, and an AI assistant that summarises documents and drafts requests.",
            "Brought calls, chat, email, notes and tasks into one activity timeline per client, with eligibility assessment and visa case tracking for case managers.",
            "Designed sales and operations dashboards (pipeline reports, funnel conversion, deal risk) and an SLA view that shows time used against each case deadline, so managers see at-risk cases before they breach.",
        ],
    ),
    (
        "Senior UI/UX Designer",
        "Market Pro | Lahore, Pakistan | 2022 \u2013 2025",
        [
            "Led UI/UX and visual design across 10+ concurrent client products in SaaS, healthcare, retail, real estate, education and hospitality.",
            "Designed SaaS onboarding flows, dashboards, responsive web apps and landing pages in Figma as lead designer, with structured handoff documentation for developers.",
            "Led the agency's rebrand and website redesign after reviewing 20+ competitor websites and talking to existing clients, rebuilding the site so client results and case studies lead the homepage.",
            "Created brand identity systems and launch visuals for clients, and mentored junior designers to keep design quality consistent across accounts.",
        ],
    ),
    (
        "Lead Graphic Designer",
        "Anokhay Digital | Lahore, Pakistan | 2020 \u2013 2022",
        [
            "Managed a team of three graphic designers: set creative direction, allocated workload and reviewed output for retail, education and healthcare accounts.",
            "Introduced reusable templates for recurring campaigns, and directed brand identity, digital campaign and motion graphics projects.",
        ],
    ),
    (
        "Graphic Designer",
        "Al Badar M/S | Lahore, Pakistan | 2018 \u2013 2020",
        ["Designed brand identities, marketing collateral and presentation decks for clients across industries, from brief to print-ready files."],
    ),
    (
        "UI Designer",
        "Delta Tech | Lahore, Pakistan | 2017 \u2013 2018",
        ["Designed responsive web interfaces, UI component libraries and icon sets, working with front-end developers on accurate implementation."],
    ),
]

PROJECTS = [
    ("Qordenate", "AI video meetings with live translation; web, desktop and mobile; launched 2026",
     "Designed the meeting experience so translation is always visible and one interface scales from a two-person call to 300 participants in up to 9 live languages. Put VoiceBridge, which speaks typed messages in each listener's language, in the main chat panel instead of a separate mode."),
    ("Dubbix", "AI video dubbing in 100+ languages; iOS, Android, Huawei and web",
     "Designed a mobile app that shows the credit cost before every job and uses one form pattern for every tool, and a web editor where teams check each speaker's translated line and preview the voice before rendering."),
    ("Qorden QSAP", "Speech analytics for contact centres",
     "Mapped every module in a user story map around a QA manager persona, and matched transcript highlights to coloured markers on the audio timeline so reviewers can hear a flagged moment before coaching."),
]

EDUCATION = [
    "<b>BS Computer Science</b> | Virtual University of Pakistan | 2017 \u2013 2021",
]
CERTIFICATIONS = [
    "<b>Certification in UI/UX Design Principles, Research &amp; Practice</b> | Lahore University of Management Sciences (LUMS) | 2025",
]


def link(href: str, text: str) -> str:
    return f'<a href="{href}" color="#444444"><u>{text}</u></a>'


bullet = ParagraphStyle("bullet", parent=body, leftIndent=12, firstLineIndent=-9, spaceAfter=1.5)


def bullets(items):
    # The bullet is typed into the text, not drawn beside it, so ATS parsers and
    # copy and paste read each line in order: bullet, then its words.
    return [Paragraph("\u2022&nbsp;&nbsp;" + t, bullet) for t in items]


def job(title, where, items):
    # Each role stays on one page, so no bullet is left alone at the top of page 2.
    return [KeepTogether([Paragraph(title, role), Paragraph(where, meta), *bullets(items)])]


def story():
    s = [
        Paragraph(NAME, name),
        Paragraph(HEADLINE, headline),
        Spacer(1, 3),
        Paragraph(f"{LOCATION} | {PHONE} | {link('mailto:' + EMAIL, EMAIL)}", contact),
        Paragraph(
            " | ".join(
                [
                    "Portfolio: " + link(PORTFOLIO, PORTFOLIO.removeprefix("https://")),
                    "LinkedIn: " + link(LINKEDIN, "linkedin.com/in/shahzaibejaz"),
                    "Behance: " + link(BEHANCE, "behance.net/shahzaibejaz"),
                ]
            ),
            contact,
        ),
        Paragraph("PROFESSIONAL SUMMARY", section),
        Paragraph(SUMMARY, body),
        Paragraph("SKILLS", section),
        *bullets([f"<b>{k}:</b> {v}" for k, v in SKILLS]),
        Paragraph("WORK EXPERIENCE", section),
    ]
    for j in JOBS:
        s += job(*j)
    s.append(Paragraph("SELECTED PROJECTS", section))
    s += bullets([f"<b>{n}</b> ({ctx}): {text}" for n, ctx, text in PROJECTS])
    s += [
        Paragraph("EDUCATION", section),
        *bullets(EDUCATION),
        Paragraph("CERTIFICATIONS", section),
        *bullets(CERTIFICATIONS),
        Paragraph("ADDITIONAL INFORMATION", section),
        Paragraph(
            "<b>Languages:</b> Urdu (Native), English (Professional) | <b>Availability:</b> Full-time, contract, freelance and remote",
            body,
        ),
    ]
    return s


def main(out: str) -> None:
    doc = SimpleDocTemplate(
        out,
        pagesize=A4,
        leftMargin=20 * mm,
        rightMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=15 * mm,
        title="Shahzaib Ijaz - Product Designer Resume",
        author="Shahzaib Ijaz",
        subject="Resume: Product Designer, UI/UX Designer, AI and SaaS products",
        keywords="Product Designer, UI/UX Designer, UX Designer, AI products, SaaS, Figma, design systems, user research, prototyping",
    )
    doc.build(story())


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
