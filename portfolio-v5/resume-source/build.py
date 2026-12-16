"""Build every resume download from one source, src/data/resume.json, so they can never disagree.

Writes public/resume/Atharva_Patil_Resume.{md,txt,docx,pdf} and resume-source/template.html (the page the PDF is
printed from). Run from anywhere: python resume-source/build.py
The PDF is printed with headless Microsoft Edge, using a throwaway profile that is removed afterwards.
"""

import html
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from docx import Document
from docx.enum.text import WD_TAB_ALIGNMENT
from docx.shared import Mm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "resume"
NAME = "Atharva_Patil_Resume"
R = json.loads((ROOT / "src" / "data" / "resume.json").read_text(encoding="utf-8"))
VIOLET = RGBColor(0x55, 0x2F, 0x9F)
INK = RGBColor(0x18, 0x0D, 0x32)


def markdown() -> str:
    lines = [f"# {R['name']}", "", f"**{R['role']}**", f"*{R['headline']}*", ""]
    lines.append(" · ".join(f"[{c['text']}]({c['href']})" if c["href"] else f"{c['label']} `{c['text']}`" for c in R["contact"]))
    lines += ["", "---", "", "## Summary", "", R["summary"], "", f"**Looking for:** {R['looking']}", ""]
    lines += ["## Projects", ""]
    for p in R["projects"]:
        lines += [f"### {p['name']}: {p['line']}", f"*{p['meta']} · [{p['url']}](https://{p['url']})*", ""]
        lines += [f"- {t}" for t in p["points"]] + [""]
    lines += [f"**Also made:** {', '.join(R['also'])}.", "", "## Experience", ""]
    for j in R["experience"]:
        lines += [f"### {j['title']}, {j['org']}", f"*{j['when']}*", ""] + [f"- {t}" for t in j["points"]] + [""]
    lines += ["## Skills", ""] + [f"- **{s['group']}:** {s['items']}" for s in R["skills"]]
    e = R["education"]
    lines += ["", "## Education", "", f"**{e['degree']}**, {e['school']}", f"*{e['when']}*", ""]
    lines += [f"*Release, download and star counts from GitHub, {R['updated']}.*", ""]
    return "\n".join(lines)


def plain() -> str:
    lines = [R["name"].upper(), R["role"], R["headline"], ""]
    lines += [f"{c['label']}: {c['text']}" for c in R["contact"]]
    lines += ["", "SUMMARY", R["summary"], "", "LOOKING FOR", R["looking"], "", "PROJECTS"]
    for p in R["projects"]:
        lines += ["", f"{p['name']}: {p['line']}", f"{p['meta']} | {p['url']}"] + [f"* {t}" for t in p["points"]]
    lines += ["", f"Also made: {', '.join(R['also'])}.", "", "EXPERIENCE"]
    for j in R["experience"]:
        lines += ["", f"{j['title']}, {j['org']} ({j['when']})"] + [f"* {t}" for t in j["points"]]
    lines += ["", "SKILLS"] + [f"{s['group']}: {s['items']}" for s in R["skills"]]
    e = R["education"]
    lines += ["", "EDUCATION", f"{e['degree']}, {e['school']} ({e['when']})", "", f"Counts from GitHub, {R['updated']}.", ""]
    return "\n".join(lines)


def word(path: Path) -> None:
    """A plain one-column document: the kind screening systems read without trouble."""
    d = Document()
    s = d.sections[0]
    s.page_width, s.page_height = Mm(210), Mm(297)
    s.left_margin = s.right_margin = Mm(16)
    s.top_margin = s.bottom_margin = Mm(11)
    base = d.styles["Normal"]
    base.font.name, base.font.size, base.font.color.rgb = "Calibri", Pt(9.5), INK
    base.paragraph_format.space_after = Pt(1.5)
    for style, size in (("Title", 22), ("Heading 1", 11), ("Heading 2", 10)):
        st = d.styles[style]
        st.font.name, st.font.size = "Calibri", Pt(size)
        st.font.color.rgb = VIOLET if style == "Heading 1" else INK
        st.paragraph_format.space_before = Pt(6 if style == "Heading 1" else 3)
        st.paragraph_format.space_after = Pt(2)
    d.add_paragraph(R["name"], style="Title")
    d.add_paragraph(R["role"]).runs[0].bold = True
    d.add_paragraph(R["headline"]).runs[0].italic = True
    d.add_paragraph("  |  ".join(c["text"] if c["label"] != "Discord" else f"Discord {c['text']}" for c in R["contact"]))

    def head(text):
        d.add_paragraph(text, style="Heading 1")

    def entry(left, right, points):
        p = d.add_paragraph(style="Heading 2")
        p.paragraph_format.tab_stops.add_tab_stop(Mm(178), WD_TAB_ALIGNMENT.RIGHT)
        p.add_run(left)
        if right:
            r = p.add_run("\t" + right)
            r.bold, r.font.size = False, Pt(8.5)
        for t in points:
            d.add_paragraph(t, style="List Bullet")

    head("Summary")
    d.add_paragraph(R["summary"])
    p = d.add_paragraph()
    p.add_run("Looking for: ").bold = True
    p.add_run(R["looking"])
    head("Projects")
    for pr in R["projects"]:
        entry(f"{pr['name']}: {pr['line']}", "", pr["points"])
        d.add_paragraph(f"{pr['meta']} | {pr['url']}").runs[0].italic = True
    d.add_paragraph(f"Also made: {', '.join(R['also'])}.")
    head("Experience")
    for j in R["experience"]:
        entry(f"{j['title']}, {j['org']}", j["when"], j["points"])
    head("Skills")
    for sk in R["skills"]:
        p = d.add_paragraph()
        p.add_run(f"{sk['group']}: ").bold = True
        p.add_run(sk["items"])
    head("Education")
    e = R["education"]
    d.add_paragraph(f"{e['degree']}, {e['school']} ({e['when']})")
    d.add_paragraph(f"Counts from GitHub, {R['updated']}.").runs[0].italic = True
    d.save(path)


def poster() -> str:
    x = html.escape
    contact = "".join(
        f"<li><b>{x(c['label'])}</b> {x(c['text'])}</li>" for c in R["contact"]
    )
    stats = "".join(f"<div><b>{x(s['n'])}</b><span>{x(s['label'])}</span></div>" for s in R["stats"])
    projects = "".join(
        f"<article class='p{' first' if i == 0 else ''}'><h3>{x(p['name'])}</h3><p class='line'>{x(p['line'])}</p>"
        f"<p class='meta'>{x(p['meta'])}</p><ul>{''.join(f'<li>{x(t)}</li>' for t in p['points'])}</ul></article>"
        for i, p in enumerate(R["projects"])
    )
    jobs = "".join(
        f"<article><h3>{x(j['title'])} <span>{x(j['org'])}</span></h3><p class='meta'>{x(j['when'])}</p>"
        f"<ul>{''.join(f'<li>{x(t)}</li>' for t in j['points'])}</ul></article>"
        for j in R["experience"]
    )
    skills = "".join(f"<dt>{x(s['group'])}</dt><dd>{x(s['items'])}</dd>" for s in R["skills"])
    e = R["education"]
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>{x(R['name'])}: Resume</title>
<style>
  /* Written by build.py from src/data/resume.json. Edit that file, not this one. */
  @page {{ size: A4; margin: 0; }}
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  body {{ width: 210mm; height: 297mm; overflow: hidden; background: #fbf7e9; color: #180d32;
    font-family: 'Segoe UI', Arial, sans-serif; font-size: 9.3pt; line-height: 1.42; }}
  h1, h2, h3, p, ul, dl, dd {{ margin: 0; padding: 0; }}
  header {{ background: #2a1466; color: #f9f2d8; padding: 11mm 13mm 6mm; position: relative; }}
  header::after {{ content: ''; position: absolute; right: 0; top: 0; width: 34mm; height: 34mm; background: #552f9f;
    clip-path: polygon(100% 0, 100% 100%, 0 0); }}
  h1 {{ font: 800 33pt/1 'Segoe UI Black', 'Arial Black', sans-serif; letter-spacing: -0.2pt; }}
  .role {{ margin-top: 4pt; font-size: 10.6pt; font-weight: 600; }}
  .head {{ margin-top: 6pt; font-size: 12.5pt; line-height: 1.3; color: #fbcb2f; max-width: 150mm; }}
  .contact {{ display: grid; grid-template-columns: repeat(3, auto); justify-content: start; gap: 2pt 16pt;
    list-style: none; margin-top: 9pt; font-size: 8.3pt; color: #e8e0f8; }}
  .contact b {{ color: #c19fe9; font-weight: 600; margin-right: 3pt; }}
  .stats {{ display: grid; grid-template-columns: 1.4fr 1fr 1fr; background: #552f9f; color: #f9f2d8; }}
  .stats div {{ padding: 6pt 13mm; display: flex; align-items: baseline; gap: 7pt; }}
  .stats div + div {{ padding-left: 0; }}
  .stats b {{ font: 800 19pt/1 'Segoe UI Black', 'Arial Black', sans-serif; color: #fbcb2f; }}
  .stats span {{ font-size: 8pt; line-height: 1.2; }}
  main {{ padding: 6mm 13mm 0; }}
  h2 {{ font-size: 11.5pt; color: #552f9f; margin: 8pt 0 4pt; padding-bottom: 2pt; border-bottom: 1.6pt solid #180d32; }}
  h2:first-child {{ margin-top: 0; }}
  .lead {{ font-size: 9.6pt; line-height: 1.45; }}
  .look {{ margin-top: 4pt; padding: 4pt 8pt; background: #ede5cb; border-left: 3pt solid #552f9f; }}
  .work {{ display: grid; grid-template-columns: 1fr 1fr; gap: 6pt 12pt; }}
  h3 {{ font: 700 10.6pt/1.2 'Segoe UI', Arial, sans-serif; }}
  h3 span {{ font-weight: 400; color: #443e62; }}
  .line {{ color: #552f9f; font-weight: 600; margin-top: 1pt; }}
  .meta {{ color: #5e577b; font-size: 7.9pt; margin: 1pt 0; }}
  article ul {{ padding-left: 10pt; margin-top: 1.5pt; }}
  article li {{ margin-bottom: 1pt; }}
  article li::marker {{ color: #552f9f; }}
  .p {{ border-top: 0.8pt solid #cfc4a4; padding-top: 4pt; }}
  .also {{ margin-top: 4pt; color: #443e62; }}
  .two {{ display: grid; grid-template-columns: 1.15fr 1fr; gap: 0 14pt; }}
  .two article + article {{ margin-top: 5pt; }}
  dl {{ display: grid; grid-template-columns: 58pt 1fr; gap: 2pt 6pt; }}
  dt {{ font-weight: 700; }}
  footer {{ position: absolute; left: 13mm; bottom: 6mm; font-size: 7pt; color: #6a6480; }}
</style>
</head>
<body>
<header>
  <h1>{x(R['name'])}</h1>
  <p class="role">{x(R['role'])}</p>
  <p class="head">{x(R['headline'])}</p>
  <ul class="contact">{contact}</ul>
</header>
<div class="stats">{stats}</div>
<main>
  <h2>Summary</h2>
  <p class="lead">{x(R['summary'])}</p>
  <p class="look"><b>Looking for:</b> {x(R['looking'])}</p>
  <h2>Projects</h2>
  <div class="work">{projects}</div>
  <p class="also"><b>Also made:</b> {x(', '.join(R['also']))}.</p>
  <div class="two">
    <section><h2>Experience</h2>{jobs}</section>
    <section><h2>Skills</h2><dl>{skills}</dl>
      <h2>Education</h2><p><b>{x(e['degree'])}</b><br />{x(e['school'])}<br />{x(e['when'])}</p></section>
  </div>
</main>
<footer>Release, download and star counts from GitHub, {x(R['updated'])}.</footer>
</body>
</html>
"""


def pdf(page: Path, out: Path) -> None:
    edge = next(
        (p for p in (Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
                     Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe")) if p.exists()),
        None,
    )
    if edge is None:
        raise SystemExit("Microsoft Edge was not found, so the PDF was not written.")
    profile = tempfile.mkdtemp(prefix="resume-edge-")
    try:
        subprocess.run(
            [str(edge), "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--user-data-dir={profile}",
             f"--print-to-pdf={out}", page.resolve().as_uri()],
            check=True, capture_output=True, timeout=90,
        )
    finally:
        shutil.rmtree(profile, ignore_errors=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{NAME}.md").write_text(markdown(), encoding="utf-8", newline="\n")
    (OUT / f"{NAME}.txt").write_text(plain(), encoding="utf-8", newline="\n")
    word(OUT / f"{NAME}.docx")
    page = ROOT / "resume-source" / "template.html"
    page.write_text(poster(), encoding="utf-8", newline="\n")
    pdf(page, OUT / f"{NAME}.pdf")
    print("resume written:", ", ".join(sorted(p.name for p in OUT.glob(f"{NAME}.*"))))


if __name__ == "__main__":
    main()
