"""Checks the three BeamDrop palette candidates and draws the swatch sheet.
Run from the repository root:  python docs/case-studies/beamdrop/palettes.py
Targets from the redesign plan: text 10:1, secondary 7:1, faint and accents 4.5:1, and the two accents
still apart for colour blind readers."""
from PIL import Image, ImageDraw, ImageFont

ROLES = ('bg', 'text', 'muted', 'faint', 'accent', 'accent2')
P = {
    'A Tube': {'light': ('#E6E9E7', '#111719', '#353F42', '#525D60', '#73490A', '#0B5670'),
               'dark':  ('#10171A', '#EEF0EA', '#B9C2C0', '#929D9C', '#F2BE2C', '#7CC6DC')},
    'B Flags': {'light': ('#F5F6F2', '#0A0C10', '#33373F', '#545963', '#0A3A8C', '#A8001C'),
                'dark':  ('#071634', '#F5F6F2', '#C3CBDB', '#98A4BD', '#FFC800', '#FF8A80')},
    'C Tag': {'light': ('#F1F1EC', '#0C0C0B', '#38382F', '#56564C', '#6E5200', '#0B4A8F'),
              'dark':  ('#0F0F0E', '#F1F1EC', '#C2C2B8', '#98988D', '#FFD400', '#FF7A66')},
}
NEED = {'text': 10, 'muted': 7, 'faint': 4.5, 'accent': 4.5, 'accent2': 4.5}
# Machado et al. 2009, severity 1.0
CVD = {'protan': ((0.152286, 1.052583, -0.204868), (0.114503, 0.786281, 0.099216), (-0.003882, -0.048116, 1.051998)),
       'deutan': ((0.367322, 0.860646, -0.227968), (0.280085, 0.672501, 0.047413), (-0.011820, 0.042940, 0.968881)),
       'tritan': ((1.255528, -0.076749, -0.178779), (-0.078411, 0.930809, 0.147602), (0.004733, 0.691367, 0.303900))}

lin = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
rgb = lambda h: [lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)]
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
ratio = lambda a, b: (max(lum(a), lum(b)) + 0.05) / (min(lum(a), lum(b)) + 0.05)


def lab(c):
    x, y, z = (sum(m * v for m, v in zip(r, c)) for r in ((0.4124, 0.3576, 0.1805), (0.2126, 0.7152, 0.0722), (0.0193, 0.1192, 0.9505)))
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    fx, fy, fz = f(x / 0.95047), f(y), f(z / 1.08883)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def gap(a, b):
    out = []
    for m in CVD.values():
        sim = [[min(1, max(0, sum(k * v for k, v in zip(r, rgb(h))))) for r in m] for h in (a, b)]
        la, lb = lab(sim[0]), lab(sim[1])
        out.append(sum((p - q) ** 2 for p, q in zip(la, lb)) ** 0.5)
    return min(out)


bad = 0
for name, themes in P.items():
    for mode, colours in themes.items():
        c = dict(zip(ROLES, colours))
        got = {r: ratio(rgb(c[r]), rgb(c['bg'])) for r in NEED}
        fails = [r for r in NEED if got[r] < NEED[r]]
        bad += len(fails)
        print(f"{name:8s} {mode:5s} " + ' '.join(f"{r} {got[r]:4.1f}" for r in NEED) + f"  accents apart {gap(c['accent'], c['accent2']):4.0f}  {'FAIL ' + ','.join(fails) if fails else 'ok'}")
print(bad, 'contrast failures')

mono = ImageFont.truetype(r'C:\Windows\Fonts\consola.ttf', 17)
big = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 30)
sheet = Image.new('RGB', (1200, 3 * 250), '#777777')
d = ImageDraw.Draw(sheet)
for i, (name, themes) in enumerate(P.items()):
    for j, mode in enumerate(('light', 'dark')):
        c = dict(zip(ROLES, themes[mode])); x, y = j * 600, i * 250
        d.rectangle([x + 4, y + 4, x + 596, y + 246], fill=c['bg'])
        d.text((x + 24, y + 18), f'{name}, {mode}', font=big, fill=c['text'])
        d.text((x + 24, y + 68), 'Send files to your phone over your own Wi-Fi.', font=mono, fill=c['text'])
        d.text((x + 24, y + 94), 'Nothing to install on the phone.', font=mono, fill=c['muted'])
        d.text((x + 24, y + 120), 'BeamDrop 4.0.1, GPL-3.0', font=mono, fill=c['faint'])
        for k, r in enumerate(('text', 'accent', 'accent2')):
            d.rectangle([x + 24 + k * 180, y + 158, x + 24 + k * 180 + 160, y + 200], fill=c[r])
            d.text((x + 24 + k * 180, y + 208), c[r], font=mono, fill=c['muted'])
sheet.save('docs/case-studies/beamdrop/palettes.png')
