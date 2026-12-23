"""Build the résumé PDF.

Usage: python3 scripts/resume-pdf.py OUTPUT.pdf

Needs ReportLab (pip install reportlab).

The layout is made for applicant tracking systems (ATS): A4, one column,
Helvetica, real selectable text, standard section headings, no tables,
columns, icons or images, and plain "Month YYYY" style dates. Portfolio,
email, LinkedIn and Behance are clickable links and also readable as text.

Every line comes from section 13 of Shahzaib's portfolio copy file
(23 Dec 2026). The web resume in src/lib/resume.ts uses the same facts.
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
HEADLINE = "Product Designer for AI &amp; SaaS"
LOCATION = "Lahore, Pakistan \u00b7 Open to remote roles"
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
    "I have 8+ years of experience in graphic, UI and product design. I\u2019ve worked on SaaS products since 2022. "
    "At Qorden AI, I design web and mobile tools for multilingual meetings, dubbing and call review."
)

SKILLS = [
    ("Core skills", "Product design, interaction design, prototyping, workflow mapping, design systems, client research and developer handoff"),
    ("Tools", "Figma, Framer, Illustrator, Photoshop and InDesign"),
]

JOBS = [
    (
        "UI/UX Designer",
        "Qorden AI | Lahore, Pakistan | 2025\u2013Present",
        [
            "Design interfaces for Qordenate, Dubbix, Qorden QSAP and qDub across web, iOS and Android.",
            "Designed 88 desktop screens covering about 30 QSAP workflows for contact centre teams working in Arabic, English and Urdu.",
            "Built the shared Figma library and documented component behaviour, including empty and error states.",
            "Worked with another designer, a motion designer and the chief marketing officer on the 25-page desktop site for Qorden.ai.",
        ],
    ),
    (
        "Product Designer (Contract)",
        "HOF Global | June\u2013August 2026",
        [
            "Designed an immigration CRM in Figma during a three-month contract alongside my role at Qorden AI.",
            "Created 79 light-mode screens and a dark theme for client records, document checks, follow-ups and deadline tracking.",
            "Designed an agent workspace for daily appointments and a separate view for managers to spot cases at risk.",
        ],
    ),
    (
        "Senior UI/UX Designer",
        "Market Pro | Lahore, Pakistan | 2022\u20132025",
        [
            "Led UI and visual design for more than 10 client products, including dashboards, onboarding flows and responsive websites.",
            "Reviewed more than 20 agency websites and spoke with clients before leading Market Pro\u2019s rebrand and website redesign.",
            "Mentored junior UI designers and prepared design specifications for developers.",
        ],
    ),
    (
        "Lead Graphic Designer",
        "Anokhay Digital | Lahore, Pakistan | 2020\u20132022",
        ["Managed three graphic designers, reviewed campaign artwork and introduced templates for recurring work."],
    ),
    (
        "Graphic Designer",
        "Al Badar M/S | Lahore, Pakistan | 2018\u20132020",
        ["Developed brand identities, presentations and print materials from client brief to final artwork."],
    ),
    (
        "UI Designer",
        "Delta Tech | Lahore, Pakistan | 2017\u20132018",
        ["Designed responsive websites, components and icons with front-end developers."],
    ),
]

EDUCATION = [
    "<b>BS Computer Science</b> | Virtual University of Pakistan | 2017\u20132021",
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
