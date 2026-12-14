"""Builds the remaining preview pages from the last site build, so every word and number is the site's own.
Run from the repository root:  python demo/pages/make-pages.py
Writes services, resume, status, privacy, terms, accessibility, editorial, support and 404 into demo/pages/."""
import json, re
from html import escape
from html.parser import HTMLParser

DIST, OUT = 'portfolio-v5/dist/', 'demo/pages/'
PUBLIC = '../../portfolio-v5/public'
LIVE = 'https://atharvapatil.tech'
VOID = {'area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
HERE = {'': '../03/', 'work': 'work.html', '3d': '3d.html', 'about': 'about.html', 'contact': 'contact.html', 'services': 'services.html',
        'resume': 'resume.html', 'status': 'status.html', 'privacy': 'privacy.html', 'terms': 'terms.html',
        'accessibility': 'accessibility.html', 'editorial': 'editorial.html', 'support': 'support.html'}


def link(href):
    if not href.startswith('/'):
        return href
    key = href.split('#')[0].strip('/')
    if key in HERE:
        return HERE[key]
    if re.search(r'\.(pdf|md|svg)$', key):
        return PUBLIC + href
    return LIVE + href


class El:
    def __init__(self, tag, attrs):
        self.tag, self.attrs, self.kids = tag, dict(attrs), []
        self.classes = (self.attrs.get('class') or '').split()

    def all(self, tag=None, cls=None):
        for k in self.kids:
            if isinstance(k, El):
                if (tag is None or k.tag == tag) and (cls is None or cls in k.classes):
                    yield k
                yield from k.all(tag, cls)

    def one(self, tag=None, cls=None):
        found = next(self.all(tag, cls), None)
        assert found is not None, ('missing', tag, cls)
        return found

    def _walk(self, markup):
        out = ''
        for k in self.kids:
            if isinstance(k, str):
                out += escape(k, quote=False) if markup else k
            elif k.tag in ('svg', 'script', 'style') or k.attrs.get('aria-hidden') == 'true':
                continue
            elif markup and k.tag == 'a':
                href = link(k.attrs.get('href', ''))
                out += f'<a class="link" href="{escape(href)}">{k._walk(markup)}</a>'
            elif markup and k.tag in ('strong', 'b', 'code'):
                out += f'<{k.tag}>{k._walk(markup)}</{k.tag}>'
            else:
                out += k._walk(markup)
        return out

    def text(self):
        return ' '.join(self._walk(False).split()).replace('→', '').replace('↗', '').strip()

    def inline(self):
        return ' '.join(self._walk(True).split()).replace('→', '').replace('↗', '').strip()


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = El('root', [])
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        el = El(tag, attrs)
        self.stack[-1].kids.append(el)
        if tag not in VOID:
            self.stack.append(el)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].kids.append(El(tag, attrs))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].kids.append(data)


def load(path):
    t = Tree()
    t.feed(open(DIST + path, encoding='utf-8').read())
    return t.root.one('main')


def page(name, title, body, script=''):
    doc = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex">
  <title>{title} preview (not deployed)</title>
  <link rel="stylesheet" href="pages.css">
</head>
<body data-page="{name}">
  <main id="content" tabindex="-1">
{body}
  </main>
  <script src="../palettes2.js"></script>
  <script src="shell.js"></script>
{script}</body>
</html>
'''
    open(OUT + name + '.html', 'w', encoding='utf-8', newline='\n').write(doc)


def items(el):
    return ''.join(f'<li>{li.inline()}</li>' for li in el.all('li'))


# ---------------------------------------------------------------- services
def services():
    m = load('services/index.html')
    rows = ''.join(f'<tr><th scope="row">{x.one(cls="s-lede-key").text()}</th><td>{x.one(cls="s-lede-val").inline()}</td></tr>'
                   for x in m.all(cls='s-lede-item'))
    work = ''.join(
        f'<article class="svc"><h3>{escape(a.one("h3").text())}</h3><div><p>{a.one(cls="s-row-short").inline()}</p>'
        f'<ul>{items(a)}</ul><a class="link" href="{link(a.one("a").attrs["href"])}">{a.one("a").text()}</a></div></article>'
        for a in m.all(cls='s-row'))
    faq = ''.join(f'<div><dt>{f.one("dt").text()}</dt><dd>{f.one("dd").inline()}</dd></div>' for f in m.all(cls='faq-item'))
    heads = [h.text() for h in m.all('h2')]
    final = m.one(cls='s-final-cta').text()
    note = m.one(cls='s-final-note').text()
    page('services', 'Services', f'''    <div class="doc-head"><h1>{m.one("h1").text()}</h1><p>{m.one(cls="section-intro").inline()}</p></div>
    <div class="pad"><table class="sheet-table"><caption class="sr">Before you start</caption><tbody>{rows}</tbody></table></div>
    <section class="band"><h2>{heads[0]}</h2><div class="svcs">{work}</div></section>
    <section class="band"><h2>{heads[1]}</h2><dl class="faq">{faq}</dl></section>
    <a class="cta" href="contact.html"><span>{final}</span><small>{note}</small></a>''')


# ---------------------------------------------------------------- resume
def resume():
    m = load('resume/index.html')
    meta = ''
    for x in m.all(cls='meta-item'):
        key, val = [k for k in x.kids if isinstance(k, El)][:2]
        meta += f'<div><dt>{key.text()}</dt><dd>{val.inline()}</dd></div>'
    actions = m.one(cls='resume-header-actions')
    downloads = ''.join(f'<a class="act" href="{link(a.attrs["href"])}" download>{a.text()}</a>' for a in actions.all('a'))
    updated = re.search(r'Updated .*', actions.text()).group(0)
    sections = list(m.all('section'))
    heads = [s.one('h2').text() for s in sections]
    jobs = ''
    for b in m.all(cls='experience-block'):
        org = next(b.all(cls='experience-org'), None)
        jobs += (f'<article>{f"<h3>{org.text()}</h3>" if org else ""}<p class="when">{b.one(cls="experience-period").text()}</p>'
                 f'<ul>{items(b)}</ul></article>')
    projects = ''.join(
        f'<article><h3>{p.one("h3").text()}</h3><p class="when">{p.one(cls="proj-item-period").text()}</p><ul>{items(p)}</ul></article>'
        for p in m.all(cls='proj-item'))
    more = ''.join(f'<li>{r.inline()}</li>' for r in m.all(cls='additional-row'))
    skills = ''.join(f'<tr><th scope="row">{s.one(cls="skill-label").text()}</th><td>{s.one(cls="skill-value").text()}</td></tr>'
                     for s in m.all(cls='skill-block'))
    page('resume', 'Resume', f'''    <div class="cv">
      <aside><h1>{m.one("h1").text()}</h1><p>{m.one(cls="resume-role").text()}</p>
        <dl class="cv-meta">{meta}</dl><div class="cv-get">{downloads}</div><p class="small">{updated}</p></aside>
      <div class="cv-sheet plate">
        <p class="cv-sum">{m.one(cls="resume-summary").inline()}</p>
        <section><h2>Experience</h2><article class="cv-lead"><h3>{heads[0]}</h3></article>{jobs}</section>
        <section><h2>{heads[1]}</h2>{projects}<h3>{m.one(cls="additional-label").text()}</h3><ul class="cv-more">{more}</ul></section>
        <section><h2>{heads[2]}</h2><table class="sheet-table"><tbody>{skills}</tbody></table></section>
        <section><h2>Education</h2><h3>{heads[3]}</h3><p>{m.one(cls="education-line").text()}</p></section>
      </div>
    </div>''')


# ---------------------------------------------------------------- status
def status():
    m = load('status/index.html')
    lib = open(OUT + 'library.js', encoding='utf-8').read()          # the owner's statuses and today's releases
    lib = json.loads(lib[lib.index('{'):lib.rindex('}') + 1])
    log = json.load(open(DIST + 'changelog.json', encoding='utf-8'))
    rows = ''
    for p in lib['projects']:
        cells = [('Status', p['status']), ('Version', p.get('version') or 'None yet'), ('Released', p.get('date') or 'Not listed'),
                 ('License', p.get('license') or 'Not listed')]
        rows += (f'<tr><th scope="row"><a href="{escape(p["url"])}">{escape(p["name"])}</a></th>'
                 + ''.join(f'<td data-k="{k}">{escape(str(v))}</td>' for k, v in cells) + '</tr>')
    entries = ''
    for i, e in enumerate(log['entries']):
        details = e.get('details') or []
        body = ''.join(f'<p>{escape(d)}</p>' for d in details)
        more = (f'<button type="button" class="more" aria-expanded="false" aria-controls="d{i}">Details</button>'
                f'<div class="details" id="d{i}" hidden>{body}</div>') if details else ''
        kind = '' if e['kind'] == 'released' else '<p class="small">In progress</p>'
        entries += (f'<li{" hidden" if i >= 8 else ""}><span class="when">{escape(e["version"])}</span>'
                    f'<div>{kind}<p>{escape(e["summary"])}</p>{more}</div></li>')
    site = m.one(cls='site-status-name').text().replace(' · ', ', ')
    desc = m.one(cls='site-status-desc').text()
    script = '''  <script>
    const log = document.getElementById('log'), all = document.getElementById('all');
    log.addEventListener('click', (e) => {
      const b = e.target.closest('.more'); if (!b) return;
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Hide details' : 'Details'; document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
    });
    all.addEventListener('click', () => {
      const rest = [...log.children].slice(8), show = rest[0].hidden;
      rest.forEach((li) => { li.hidden = !show; });
      all.setAttribute('aria-expanded', String(show)); all.textContent = show ? 'Show the latest 8 only' : all.dataset.more;
      if (show) rest[0].querySelector('button')?.focus();
    });
  </script>
'''
    label = f'Show all {len(log["entries"])} versions'
    page('status', 'Status', f'''    <div class="doc-head"><h1>{m.one("h1").text()}</h1><p>{m.one(cls="section-intro").text()}</p></div>
    <div class="pad"><p class="plate state"><b>{site}</b><br>{desc}</p></div>
    <section class="band"><h2>Every product</h2>
      <table class="board-t"><thead><tr><th scope="col">Product</th><th scope="col">Status</th><th scope="col">Version</th><th scope="col">Released</th><th scope="col">License</th></tr></thead><tbody>{rows}</tbody></table>
      <p class="small">Checked against GitHub on 14 December 2026. Each repository can move faster than this page.</p></section>
    <section class="band"><h2>Changelog</h2><ol class="ledger" id="log">{entries}</ol>
      <button type="button" class="act" id="all" aria-expanded="false" aria-controls="log" data-more="{label}">{label}</button></section>''', script)


# ---------------------------------------------------------------- policy pages
def document(name, title):
    m = load(name + '/index.html')
    blocks, toc, n = [], '', 0

    def walk(el):
        nonlocal n, toc
        for k in el.kids:
            if not isinstance(k, El):
                continue
            if k.tag in ('h1',) or 'section-intro' in k.classes or 'section-eyebrow' in k.classes:
                continue
            if k.tag == 'h2':
                n += 1
                toc += f'<li><a href="#s{n}">{k.text()}</a></li>'
                blocks.append(f'<h2 id="s{n}">{k.text()}</h2>')
            elif k.tag == 'h3':
                blocks.append(f'<h3>{k.text()}</h3>')
            elif k.tag == 'p':
                blocks.append(f'<p>{k.inline()}</p>')
            elif k.tag in ('ul', 'ol'):
                blocks.append(f'<ul>{items(k)}</ul>')
            else:
                walk(k)

    walk(m)
    assert n, name
    page(name, title, f'''    <div class="doc-head"><h1>{m.one("h1").text()}</h1><p>{m.one(cls="section-intro").inline()}</p></div>
    <div class="doc">
      <nav class="toc" aria-label="On this page"><ol>{toc}</ol></nav>
      <article>{"".join(blocks)}</article>
    </div>''')


# ---------------------------------------------------------------- support
def support():
    m = load('support/index.html')
    lib = open(OUT + 'library.js', encoding='utf-8').read()
    lib = json.loads(lib[lib.index('{'):lib.rindex('}') + 1])
    state = {p['name']: p for p in lib['projects']}
    cards = {}
    for a in m.all('article', 'sup-card'):
        kids = [x for x in a.kids if isinstance(x, El)]
        upi = 'sup-upi' in a.classes
        head = next(k.text() for k in kids if k.tag == 'h2')
        words = next(k.inline() for k in kids if k.tag == 'p' and not k.classes)
        img = next(k for k in kids if k.tag == 'img')
        qr = f'<img class="qr" src="{link(img.attrs["src"])}" alt="{escape(img.attrs["alt"])}" width="{img.attrs["width"]}" height="{img.attrs["height"]}">'
        extra = ''
        for k in kids:
            if k.tag == 'a':
                extra += f'<p><a class="act" href="{escape(link(k.attrs["href"]))}">{k.text()}</a></p>'
            elif k.tag == 'p' and 'sup-small' in k.classes:
                extra += f'<p class="small">{k.inline()}</p>'
        cards['upi' if upi else 'bmc'] = (head, words, qr, extra)
    rows = ''
    for a in m.one(cls='sup-list').all('a'):
        name, line = a.one('b').text(), a.one('span').text()
        x = state.get(name, {})
        meta = ', '.join(v for v in (x.get('status'), x.get('version')) if v)
        rows += f'<li><a href="{escape(link(a.attrs["href"]))}"><b>{escape(name)}</b><span>{escape(line)}</span><small>{escape(meta)}</small></a></li>'
    u, c = cards['upi'], cards['bmc']
    page('support', 'Support', f'''    <div class="give2">
      <div class="g-head"><h1>{m.one("h1").text()}</h1><p>{m.one(cls="sup-lede").inline()}</p></div>
      <article class="g-way g-upi" aria-labelledby="upi-h"><h2 id="upi-h">{u[0]}</h2><p>{u[1]}</p>{u[2]}{u[3]}</article>
      <article class="g-way g-bmc" aria-labelledby="bmc-h"><h2 id="bmc-h">{c[0]}</h2><p>{c[1]}</p>{c[3]}{c[2]}</article>
    </div>
    <section class="band"><h2>{m.one(cls="sup-h2").text()}</h2><ul class="funds">{rows}</ul><p class="small">{m.one(cls="sup-note").inline()}</p></section>''')


# ---------------------------------------------------------------- not found
def not_found():
    m = load('404.html')
    rows = ''
    for r in m.all(cls='nf-diag-row'):
        key, val = [k for k in r.kids if isinstance(k, El)][:2]
        route = 'route' in key.text()   # filled in by the page itself, so the live page's dash is not copied
        cell = '<td id="route"></td>' if route else f'<td>{val.text()}</td>'
        rows += f'<tr><th scope="row">{key.text()}</th>{cell}</tr>'
    page('404', 'Page not found', f'''    <div class="nf">
      <p class="nf-num" role="img" aria-label="404"><span aria-hidden="true">4</span><img src="../phone/disc-cut.webp" alt=""><span aria-hidden="true">4</span></p>
      <h1>{m.one("h1").text()}</h1>
      <p>{m.one(cls="nf-intro").inline()}</p>
      <table class="sheet-table"><tbody>{rows}</tbody></table>
      <p class="nf-go"><a class="act" href="../03/">Back to home</a> <a class="act" href="work.html">See the work</a></p>
      <div id="game"></div>
    </div>''', "  <script>document.getElementById('route').textContent = location.pathname;</script>\n  <script src=\"../parts/game.js\"></script>\n")


services(); resume(); status(); support(); not_found()
for name, title in [('privacy', 'Privacy'), ('terms', 'Terms'), ('accessibility', 'Accessibility'), ('editorial', 'Editorial policy')]:
    document(name, title)
print('9 pages written')
