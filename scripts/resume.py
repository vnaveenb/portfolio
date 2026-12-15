"""Generate public, phone-free PDF downloads from the website profile."""
from datetime import datetime
import json
from pathlib import Path
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

DATA = Path(__file__).resolve().parents[1] / "data"
profile = json.loads((DATA / "profile.json").read_text(encoding="utf-8"))
p = profile["personal"]
width, height = A4
left, right = 39, width - 39
ink, text, accent = "#191a18", "#41423e", "#ac3514"


def date(value):
    if len(value) == 7:
        return datetime.strptime(value, "%Y-%m").strftime("%b %Y")
    return datetime.strptime(value, "%Y-%m-%d").strftime("%d %b %Y")


def generate(upcoming):
    edition = "upcoming" if upcoming else "current"
    pdf = Canvas(str(DATA / f"resume-{edition}.pdf"), pagesize=A4, invariant=1)
    pdf.setTitle(p["name"] + " | Generative AI Engineer")
    pdf.setAuthor(p["name"])
    y = height - 52

    def line(value, x=left, size=10, color=ink, bold=False, url=None, align_right=False):
        font = "Helvetica-Bold" if bold else "Helvetica"
        length = pdf.stringWidth(value, font, size)
        if align_right:
            x -= length
        assert x + length <= right + .1, value
        pdf.setFont(font, size)
        pdf.setFillColor(HexColor(color))
        pdf.drawString(x, y, value)
        if url:
            pdf.linkURL(url, (x, y - 2, x + length, y + size))
        return x + length

    def paragraph(value, bullet=False):
        nonlocal y
        x = left
        if bullet:
            line("•", size=11, color=accent)
            x += 12
        for row in simpleSplit(value, "Helvetica", 10.3, right - x):
            line(row, x, 10.3, text)
            y -= 14.5
        y -= 2

    def heading(label):
        nonlocal y
        y -= 12
        endpoint = line(label.upper(), size=10, bold=True, color=accent)
        pdf.setStrokeColor(HexColor("#d7d7cf"))
        pdf.line(endpoint + 12, y + 3, right, y + 3)
        y -= 19

    line(p["name"], size=25, bold=True)
    line(p["location"], x=right, size=11, color=text, align_right=True)
    y -= 21
    contacts = [(p["email"], "mailto:" + p["email"]), ("naveenb.dev", "https://naveenb.dev/"),
                ("linkedin.com/in/naveenbusiraju", profile["social"]["linkedin"]),
                ("github.com/vnaveenb", profile["social"]["github"])]
    x = left
    for label, url in contacts:
        x = line(label, x, size=9.4, color=accent, url=url) + 15
    y -= 24
    paragraph("Generative AI engineer with 5+ years in software engineering. I build multi-agent systems, retrieval pipelines and document processing applications with Azure OpenAI, LangGraph and Python.")
    heading("Experience")

    def position(job, dates):
        nonlocal y
        x = line(job["title"], size=11.2, bold=True)
        company = job.get("company", "Atos")
        end = line(f'  /  {company}  /  {job["location"]}', x, 10, text)
        assert end + 8 < right - pdf.stringWidth(dates, "Helvetica", 9.8)
        line(dates, right, 9.8, accent if "Starts" in dates else text, align_right=True)
        y -= 17

    for role in profile["experience"]:
        start = date(role["start"])
        if "end" not in role:
            dates = "Starts " + start if upcoming else start + " – Present"
        else:
            dates = start + " – " + date(role["end"])
        position(role, dates)
        if "previousRole" in role:
            prior = role["previousRole"]
            position(prior, date(prior["start"]) + " – " + date(prior["end"]))
        for point in role["points"]:
            paragraph(point, bullet=True)
        y -= 6

    heading("Selected projects")
    for project in profile["projects"]:
        if not project.get("featured"):
            continue
        url = profile["social"]["github"] + "/" + project["id"]
        end = line(project["title"], size=10.5, bold=True, url=url)
        line("  /  " + " · ".join(project["tags"]), end, 9.7, accent, url=url)
        y -= 14
        paragraph(project["summary"])
        y -= 4

    heading("Technical skills")
    for group in profile["skills"]:
        end = line(group["name"], size=10, bold=True)
        line(", ".join(group["items"]), max(left+105, end + 8), size=9.8, color=text)
        y -= 15

    heading("Education")
    for degree in profile["education"]:
        end = line(degree["degree"], size=10, bold=True)
        line("  /  " + degree["institution"], end, size=9.8, color=text)
        line(degree["dates"], right, size=9.5, color=text, align_right=True)
        y -= 15

    heading("Certifications")
    for cert in profile["certifications"]:
        suffix = "  /  " + cert["id"] if "id" in cert else ""
        line(cert["name"] + suffix, size=10, url=cert.get("url"))
        line(cert["year"], right, size=9.5, color=text, align_right=True)
        y -= 15

    assert y > 18, "Content exceeds one page"
    print(edition, round(y), "points left")
    pdf.showPage()
    pdf.save()


if __name__ == "__main__":
    generate(True)
    generate(False)
