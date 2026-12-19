"""Build the résumé PDF.

Usage: python3 scripts/resume-pdf.py OUTPUT.pdf

Needs ReportLab (pip install reportlab). The layout matches the original
public/shahzaib-resume.pdf: A4, Helvetica, one column. Portfolio, email,
LinkedIn and Behance are clickable links.
"""

import sys

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, ListFlowable, ListItem, Paragraph, SimpleDocTemplate, Spacer

# Contact details. Change these in one place.
NAME = "SHAHZAIB IJAZ"
HEADLINE = "Product Designer | UI/UX Designer | AI &amp; SaaS Products"
LOCATION = "Lahore, Pakistan"
PHONE = "+92 304 6826014"
EMAIL = "shahzaibijaz191@gmail.com"
PORTFOLIO = "https://v0-shahzaibijaz.vercel.app"
LINKEDIN = "https://www.linkedin.com/in/shahzaibejaz"
BEHANCE = "https://www.behance.net/shahzaibejaz"

INK = colors.HexColor("#111111")
MUTED = colors.HexColor("#555555")

name = ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=20, leading=24, textColor=INK)
headline = ParagraphStyle("headline", fontName="Helvetica-Bold", fontSize=10.5, leading=14, textColor=INK, spaceBefore=2)
contact = ParagraphStyle("contact", fontName="Helvetica", fontSize=8.8, leading=12, textColor=MUTED)
section = ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=INK, spaceBefore=12, spaceAfter=4)
body = ParagraphStyle("body", fontName="Helvetica", fontSize=9.5, leading=12.6, textColor=INK, alignment=TA_LEFT)
role = ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=9.8, leading=13, textColor=INK, spaceBefore=6)
meta = ParagraphStyle("meta", fontName="Helvetica", fontSize=8.8, leading=12, textColor=MUTED, spaceAfter=2)


def link(href: str, text: str) -> str:
    return f'<a href="{href}" color="#555555"><u>{text}</u></a>'


def bullets(items):
    return ListFlowable(
        [ListItem(Paragraph(t, body), leftIndent=12, bulletColor=INK) for t in items],
        bulletType="bullet",
        start="\u2022",
        bulletFontSize=6,
        leftIndent=12,
        bulletOffsetY=-2,
    )


def job(title, where, items):
    # Each role stays on one page, so no bullet is left alone at the top of page 2.
    return [KeepTogether([Paragraph(title, role), Paragraph(where, meta), bullets(items)])]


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
        Paragraph(
            "I\u2019m a product designer with 8+ years across visual, UI and product design. At Qorden AI, I design "
            "multilingual meetings, video dubbing and call review tools. I also built a shared Figma design system and "
            "previously managed a team of three graphic designers. I own the full product design process, from user research and "
            "information architecture to wireframes, prototypes and developer-ready Figma specifications, and I hold a "
            "Computer Science degree. Recently I designed an AI-assisted immigration CRM for HOF Global. A background in "
            "graphic design and brand identity adds strong visual craft to every product.",
            body,
        ),
        Paragraph("SKILLS", section),
        bullets(
            [
                "<b>Product Design &amp; UX:</b> End-to-end product design, user research, usability testing, user flows, journey mapping, information architecture, wireframing, prototyping, interaction design",
                "<b>AI Product Design:</b> AI-powered SaaS products, voice and multilingual AI interfaces, AI dubbing and translation workflows, designing for AI-generated output, communicating AI value to enterprise users",
                "<b>UI Design:</b> SaaS web applications, CRM design, dashboards, onboarding flows, responsive and mobile-first design, landing pages, visual hierarchy, typography",
                "<b>Design Systems:</b> Component libraries, design tokens, color systems, annotated specifications, developer handoff",
                "<b>Collaboration:</b> Agile workflow, cross-functional work with product managers and engineers, design reviews, mentoring",
                "<b>Tools:</b> Figma, Framer, Adobe Photoshop, Adobe Illustrator, Adobe InDesign",
                "<b>Visual &amp; Brand Design:</b> Brand identity, logo design, marketing and social media design, art direction, motion graphics",
            ]
        ),
        Paragraph("WORK EXPERIENCE", section),
    ]
    s += job(
        "UI/UX Designer",
        "Qorden AI | Lahore, Pakistan | 2025 \u2013 Present",
        [
            "Design four AI products end to end, for multilingual meetings, video dubbing, speech analytics, and voice translation (Qordenate, Dubbix, QSAP, qDub), serving healthcare, hospitality, and business communication clients.",
            "Design AI-driven user experiences across web and mobile, owning the full process: user research, user flows, wireframes, interactive prototypes, usability reviews, and developer-ready Figma specifications.",
            "Built a shared Figma library of typography styles, colours and reusable components for the product team.",
            "Designed the qDub SaaS landing page and interactive illustration cards to strengthen conversion messaging for enterprise buyers in GCC and Southeast Asian markets.",
            "Partner with product managers and engineers in an agile workflow, managing design deliverables across concurrent product workstreams and supporting accurate implementation.",
            "Lead brand and marketing visuals so product UI and marketing assets share one consistent visual language.",
        ],
    )
    s += job(
        "Product Designer (Contract, alongside Qorden AI)",
        "HOF Global | Jun 2026 \u2013 Aug 2026",
        [
            "Designed an end-to-end immigration CRM web app in Figma covering client and contact management, deals, sales pipeline, document management, communication, tasks, calendar, and reporting, delivered in light and dark themes.",
            "Designed AI-powered document verification flows, including OCR data extraction, AI confidence scores, automated verification checks, and an AI assistant for summarizing documents and drafting requests.",
            "Designed sales and operations dashboards: pipeline reports, funnel stage conversion, deal risk monitoring, daily team progress, and agent attendance tracking.",
            "Unified client communication into one workspace by designing in-app calling, WhatsApp-style chat, email logging, notes, and task scheduling on a single client activity timeline.",
            "Designed client eligibility assessment and visa case tracking views to help case managers assess applicants and manage case documents.",
        ],
    )
    s += job(
        "Senior UI/UX Designer",
        "Market Pro | Lahore, Pakistan | 2022 \u2013 2025",
        [
            "Led UI/UX and visual design across 10+ concurrent client products in SaaS, healthcare, retail, real estate, education, and hospitality.",
            "Designed SaaS dashboards, onboarding flows, responsive web interfaces, and landing pages in Figma as lead designer on product accounts, with structured handoff documentation for developers.",
            "Created brand identity systems and marketing visuals for client launches, keeping product and brand design consistent across channels.",
            "Reviewed and mentored junior designers to maintain design quality and consistency across client accounts.",
        ],
    )
    s += job(
        "Lead Graphic Designer",
        "Anokhay Digital | Lahore, Pakistan | 2020 \u2013 2022",
        [
            "Introduced reusable templates for recurring campaigns and managed a team of three graphic designers.",
            "Set creative direction, allocated workload, and reviewed output for retail, education, and healthcare accounts.",
            "Directed brand identity, digital campaign, and motion graphics projects.",
        ],
    )
    s += job(
        "Graphic Designer",
        "Al Badar M/S | Lahore, Pakistan | 2018 \u2013 2020",
        ["Designed brand identities, marketing collateral, and presentation decks for multi-industry clients, from brief to print-ready files."],
    )
    s += job(
        "UI Designer",
        "Delta Tech | Lahore, Pakistan | 2017 \u2013 2018",
        [
            "Designed responsive web interfaces, UI component libraries, and icon sets for client platforms.",
            "Collaborated with front-end developers to ensure accurate implementation and apply usability best practices.",
        ],
    )
    s += [
        Paragraph("EDUCATION &amp; CERTIFICATIONS", section),
        bullets(
            [
                "<b>Certification in UI/UX Design Principles, Research &amp; Practice</b> | Lahore University of Management Sciences (LUMS) | 2025",
                "<b>BS Computer Science</b> | Virtual University of Pakistan | 2017 \u2013 2021",
            ]
        ),
        Paragraph("ADDITIONAL INFORMATION", section),
        Paragraph(
            "<b>Languages:</b> Urdu (Native), English (Professional) | <b>Availability:</b> Full-time, contract, freelance, and remote",
            body,
        ),
    ]
    return s


def main(out: str) -> None:
    doc = SimpleDocTemplate(
        out,
        pagesize=A4,
        leftMargin=22 * mm,
        rightMargin=20 * mm,
        topMargin=18 * mm,
        bottomMargin=16 * mm,
        title="Shahzaib Ijaz - Product Designer Resume",
        author="Shahzaib Ijaz",
        subject="Resume",
    )
    doc.build(story())


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
