"""Builds demo/pages/library.js: every project with the owner's status (demo/review/choices.txt),
its newest release from GitHub, and the words and links the site already uses.
Run from the repository root:  python demo/pages/make-library.py   (needs the gh tool, signed in)"""
import json, re, subprocess

OWNER = 'p4inz-code'
# name: (shelf, repository or None, picture or None, one line)
NEW = {
    'BeamDrop': ('Apps', 'beamdrop', '../case/beamdrop/img/desktop.png', 'Send files to your phone over your own Wi-Fi.'),
    'Kinoz': ('Apps', 'kinoz', None, 'A calm, fast, offline media player for videos, music, images and GIFs.'),
    'Repose Vault': ('Apps', 'repose-vault', None, 'An airgapped, memory hard desktop vault.'),
    'TextRepairo': ('Apps', 'TextRepairo', None, 'An offline text fixer. Messy text in any language becomes clear English.'),
    'DownloadForge Pro': ('Browser', 'downloadforge-pro', None, 'A video downloader and stream recorder extension for Chromium.'),
    'VelvetGlass': ('Browser', 'velvetglass', None, 'A purple theme, new tab workspace and privacy shield for Chrome.'),
    'repo-map': ('Tools', 'repo-map', None, 'Architecture overviews for any code repository.'),
    'Skyprism': ('Games', 'Skyprism', None, 'Endless 3D obstacle survival in the browser.'),
    'DocFlow': ('Apps', 'docflow', None, 'An offline PDF editor.'),
}
SHELF = {
    'Apps': ['Kanvaz', 'Kanvaz Mini', 'Nexus', 'Painfree Vault', 'Glint', 'CrossPort', 'Outlinedesk', 'DRAFT', 'Ropework'],
    'Tools': ['MINK', 'Veris', 'Obscura'], 'Systems': ['Pursue OS', 'Mission OS'], 'Browser': ['Painz Browser'],
    'Games': ['Project Ascent'], 'For artists': ['3D Ref Skills', 'Reference Engineering'], 'Websites': ['AniFX Fest 2026', 'Kalasadhana Academy'],
}
ORDER = ['Apps', 'Tools', 'Systems', 'Browser', 'Games', 'For artists', 'Websites']

choices, main = {}, []
for line in open('demo/review/choices.txt', encoding='utf-8').read().splitlines():
    key, _, value = line.partition(': ')
    if key == 'Main page':
        main = [x.strip() for x in value.split(',')]
    elif value:
        choices[key] = value.strip()

site = {p['name']: p for p in json.load(open('portfolio-v5/dist/projects.json', encoding='utf-8'))['projects']}
shell = open('demo/pages/shell.js', encoding='utf-8').read()
pictures = dict(re.findall(r"'?([\w-]+)'?: '([^']+\.webp)'", shell[shell.index('window.PICTURES'):shell.index('window.ASSETS')]))


def release(repo):
    r = subprocess.run(['gh', 'api', f'repos/{OWNER}/{repo}/releases/latest', '-q', '[.tag_name, .published_at] | @tsv'],
                       capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout.strip():
        return None, None
    tag, date = r.stdout.strip().split('\t')
    return tag.replace('v.', 'v'), date[:10]


ICONS = json.load(open('demo/pages/icons/index.json'))   # each app's own icon, from its repository
out = []
for name, status in choices.items():
    if status == 'Hide':
        continue
    s = site.get(name)
    if name in NEW:
        shelf, repo, picture, line = NEW[name]
    else:
        shelf = next(k for k, v in SHELF.items() if name in v)
        repo = (s.get('repository') or '').rstrip('/').split('/')[-1] or None
        line = s['tagline']
        picture = '../../portfolio-v5/public/assets/' + pictures[s['slug']] if s['slug'] in pictures else None
    version, date = release(repo) if repo else (None, None)
    if not version and s and s.get('version') and re.match(r'v\d', s['version']):
        version, date = s['version'], s.get('versionDate')
    url = s['pageUrl'] if s else f'https://github.com/{OWNER}/{repo}'
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    out.append({'icon': 'icons/' + ICONS[slug] if slug in ICONS else None, 'name': name, 'shelf': shelf, 'status': status, 'version': version, 'date': date, 'line': line,
                'url': url, 'repo': f'https://github.com/{OWNER}/{repo}' if repo else None, 'picture': picture,
                'main': main.index(name) + 1 if name in main else 0,
                'platforms': (s or {}).get('platforms') or [], 'license': (s or {}).get('license')})

out.sort(key=lambda p: (ORDER.index(p['shelf']), p['main'] or 9))
checked = subprocess.run(['date', '+%Y-%m-%d'], capture_output=True, text=True, shell=False).stdout.strip() or '2026-12-14'
data = {'checked': checked, 'shelves': ORDER, 'projects': out}
open('demo/pages/library.js', 'w', encoding='utf-8', newline='\n').write(
    '// Made by make-library.py from the owner\'s choices and GitHub. Do not edit by hand.\nwindow.LIBRARY = '
    + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
print(len(out), 'projects;', 'main:', [p['name'] for p in sorted(out, key=lambda p: p['main']) if p['main']])
for p in out:
    print(f"  {p['shelf']:11s} {p['name']:24s} {p['status']:9s} {p['version'] or '':10s} {p['date'] or ''}")
