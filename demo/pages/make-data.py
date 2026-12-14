"""Builds demo/pages/data.js from the last site build, so the previews show the site's own words and numbers.
Run from the repository root:  python demo/pages/make-data.py
The retired studio name is left out of everything written here."""
import html, json, re

DIST = 'portfolio-v5/dist/'
RETIRED = re.compile(r'north\s*byte', re.I)

projects = json.load(open(DIST + 'projects.json', encoding='utf-8'))
about = open(DIST + 'about/index.html', encoding='utf-8').read()


def clean(fragment):
    text = html.unescape(re.sub(r'<[^>]+>', '', fragment)).strip()
    return ' '.join(s for s in re.split(r'(?<=[.!?])\s+', text) if not RETIRED.search(s))


log = []
for row in re.findall(r'<li class="log-row"[^>]*>(.*?)</li>(?=<li class="log-row"|\s*</ol>)', about, re.S):
    when = clean(re.search(r'class="log-when"[^>]*>(.*?)</span>', row, re.S).group(1))
    title = clean(re.search(r'class="log-title"[^>]*>(.*?)</h3>', row, re.S).group(1))
    body = clean(re.search(r'class="log-text"[^>]*>(.*?)</p>', row, re.S).group(1))
    links = [clean(a) for a in re.findall(r'class="chip"[^>]*>(.*?)</a>', row, re.S)]
    log.append({'when': when, 'title': title, 'text': body, 'projects': links})
assert log, 'no ship log rows found'

keep = ('slug', 'name', 'tagline', 'kind', 'status', 'pageUrl', 'repository')
data = {
    'checked': projects['checkedAgainstGitHub'],
    'projects': [{k: p[k] for k in keep} for p in projects['projects']],
    'log': log,
}
out = json.dumps(data, ensure_ascii=False, indent=1)
assert not RETIRED.search(out), 'retired name in the data'
open('demo/pages/data.js', 'w', encoding='utf-8').write(
    '// Made by make-data.py from the last site build. Do not edit by hand.\nwindow.SITE = ' + out + ';\n')
print(len(data['projects']), 'projects,', len(log), 'log rows')
