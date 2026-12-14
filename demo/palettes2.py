"""Five purple and cream palettes, built in OKLCH from a stated colour theory scheme, then measured.
Measures: WCAG contrast of every text role against bg and s2, colour blind separation of the two accents,
and the distance between palettes. Writes demo/palettes2.js."""
import math, json, itertools

def oklch_to_srgb(L, C, h):
    a = C * math.cos(math.radians(h)); b = C * math.sin(math.radians(h))
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return [r, g, bl]
def enc(c):
    c = min(1, max(0, c)); return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
def lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def in_gamut(rgb): return all(-0.002 <= v <= 1.002 for v in rgb)
def hexof(L, C, h):
    # reduce chroma until the colour fits in sRGB
    c = C
    while c > 0 and not in_gamut(oklch_to_srgb(L, c, h)): c -= 0.002
    rgb = [enc(v) for v in oklch_to_srgb(L, max(c, 0), h)]
    return '#%02X%02X%02X' % tuple(round(v * 255) for v in rgb)
def rgb_of(hx): return [int(hx[i:i + 2], 16) / 255 for i in (1, 3, 5)]
def lum(hx): r, g, b = [lin(v) for v in rgb_of(hx)]; return 0.2126 * r + 0.7152 * g + 0.0722 * b
def contrast(a, b):
    la, lb = lum(a), lum(b); hi, lo = max(la, lb), min(la, lb); return (hi + 0.05) / (lo + 0.05)

# colour blind simulation (Machado 2009, severity 1.0), in linear sRGB
CVD = {
 'deutan': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
 'protan': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
 'tritan': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}
def sim(hx, kind):
    v = [lin(c) for c in rgb_of(hx)]; M = CVD[kind]
    o = [sum(M[i][j] * v[j] for j in range(3)) for i in range(3)]
    return '#%02X%02X%02X' % tuple(round(enc(c) * 255) for c in o)
def lab(hx):
    r, g, b = [lin(c) for c in rgb_of(hx)]
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047; y = 0.2126 * r + 0.7152 * g + 0.0722 * b; z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
def dE(a, b): la, lb = lab(a), lab(b); return math.dist(la, lb)

CREAM = (0.93, 0.03, 90)
PALS = [
 dict(id='violetsaffron', name='Violet and Saffron', scheme='Complementary, vivid', theory='Violet (hue 292) against saffron (88), which sit opposite each other on the wheel, so each makes the other look stronger. Cream carries the text. Saffron is kept to small spots so the violet leads.',
      why='The loudest of the five. Violet with a deep saffron instead of a lemon yellow keeps it rich and not a toy.',
      dark=dict(bg=(.26, .115, 292), accent=(.86, .165, 90), accent2=(.76, .11, 305), text=(.94, .03, 92), tint=292),
      light=dict(bg=(.96, .035, 95), accent=(.42, .17, 293), accent2=(.48, .11, 75), text=(.20, .07, 292), tint=292)),
 dict(id='plummustard', name='Plum and Mustard', scheme='Split complementary, earthy', theory='A red leaning purple, plum (335), with mustard (82) and a clay rose (15) beside it. The rose sits on the plum side, the mustard on the opposite side, so there is warmth and a counterpoint without a hard clash.',
      why='Muted and earthy: it reads like a dyed cloth, not a screen. Mustard on plum is the quiet cousin of violet and gold.',
      dark=dict(bg=(.18, .045, 335), accent=(.81, .125, 84), accent2=(.67, .11, 12), text=(.93, .03, 85), tint=335),
      light=dict(bg=(.95, .03, 90), accent=(.40, .13, 335), accent2=(.47, .10, 80), text=(.23, .06, 335), tint=335)),
 dict(id='lilacbutter', name='Lilac and Butter', scheme='Soft near complement, pastel', theory='Lilac (302) and butter (100) at low chroma and high lightness. Hue difference is large but the colours are gentle, so the contrast comes from light against dark ink.',
      why='A pastel pair that still passes strict contrast. Pastel purple and yellow usually fails on small text.',
      dark=dict(bg=(.29, .055, 302), accent=(.92, .12, 100), accent2=(.80, .09, 305), text=(.95, .04, 100), tint=300),
      light=dict(bg=(.97, .045, 100), accent=(.46, .15, 300), accent2=(.45, .09, 95), text=(.24, .07, 300), tint=300)),
 dict(id='indigohoney', name='Indigo and Honey', scheme='Cool deep with warm gold, near complement', theory='A blue leaning violet, indigo (272), with honey amber (70) and a periwinkle (275). The honey is warmer and more orange than the other yellows here, so it reads as lamp light on a night sky.',
      why='The coolest ground of the five and the warmest yellow. It looks like a window lit at night.',
      dark=dict(bg=(.13, .07, 268), accent=(.80, .14, 70), accent2=(.68, .12, 275), text=(.94, .03, 90), tint=272),
      light=dict(bg=(.955, .03, 90), accent=(.42, .17, 272), accent2=(.46, .11, 65), text=(.20, .07, 272), tint=272)),
 dict(id='aubergineciron', name='Aubergine and Citron', scheme='Complementary, acid', theory='A magenta leaning purple, aubergine (318), against citron, a yellow with green in it (115), with orchid (325) as the quiet second voice. Citron is the sharpest yellow here and is used sparingly.',
      why='The rarest yellow of the five. Citron on aubergine feels like a highlighter on a dark book, so it is the most unusual and the hardest to overuse.',
      dark=dict(bg=(.17, .05, 318), accent=(.86, .17, 115), accent2=(.70, .12, 325), text=(.93, .03, 100), tint=318),
      light=dict(bg=(.955, .03, 100), accent=(.42, .15, 320), accent2=(.45, .12, 115), text=(.21, .06, 318), tint=318)),
]

def build(mode, d):
    L, C, h = d['bg']
    out = {}
    out['bg'] = hexof(L, C, h)
    step = 0.035 if mode == 'dark' else -0.035
    out['s1'] = hexof(L + step, C, h); out['s2'] = hexof(L + step * 2.2, C, h)
    out['text'] = hexof(*d['text'])
    tL, tC, th = d['text']
    out['accent'] = hexof(*d['accent']); out['accent2'] = hexof(*d['accent2'])
    # muted and faint are the text colour pulled toward the background until they just clear the target ratios
    def pull(target):
        lo, hi = 0.0, 1.0
        for _ in range(30):
            mid = (lo + hi) / 2
            Lm = tL + (L - tL) * mid; Cm = tC + (C - tC) * mid
            hx = hexof(Lm, Cm, th)
            if contrast(hx, out['s2']) >= target: lo = mid
            else: hi = mid
        Lm = tL + (L - tL) * lo; Cm = tC + (C - tC) * lo
        return hexof(Lm, Cm, th)
    out['muted'] = pull(7.0); out['faint'] = pull(4.7)
    return out

def measure(m):
    r = {}
    r['text'] = contrast(m['text'], m['bg']); r['muted'] = contrast(m['muted'], m['s2']); r['faint'] = contrast(m['faint'], m['s2'])
    r['acc'] = contrast(m['accent'], m['s2']); r['acc2'] = contrast(m['accent2'], m['s2'])
    r['accSep'] = {k: round(dE(sim(m['accent'], k), sim(m['accent2'], k)), 1) for k in CVD}
    r['accSep']['normal'] = round(dE(m['accent'], m['accent2']), 1)
    return r

data = []
for p in PALS:
    e = dict(id=p['id'], name=p['name'], scheme=p['scheme'], theory=p['theory'], why=p['why'])
    for mode in ('dark', 'light'):
        m = build(mode, p[mode]); e[mode] = m; e['m_' + mode] = measure(m)
    data.append(e)

# report
for e in data:
    print(e['name'], '|', e['scheme'])
    for mode in ('dark', 'light'):
        r = e['m_' + mode]
        print('  %s bg %s text %.1f muted %.1f faint %.1f accent %.1f accent2 %.1f | accent split dE %s' % (mode, e[mode]['bg'], r['text'], r['muted'], r['faint'], r['acc'], r['acc2'], r['accSep']))
bad = []
for e in data:
    for mode in ('dark', 'light'):
        r = e['m_' + mode]
        if r['text'] < 10 or r['muted'] < 7 or r['faint'] < 4.5 or r['acc'] < 4.5 or r['acc2'] < 4.5: bad.append((e['id'], mode, 'contrast'))
        if min(r['accSep'].values()) < 15: bad.append((e['id'], mode, 'accents too close for some vision: %s' % r['accSep']))
print('problems:', bad)
# distance between palettes: mean of dE of the accent pair and bg
print('pairwise accent dE (dark):')
for a, b in itertools.combinations(data, 2):
    print('  %-10s %-10s %.0f' % (a['id'], b['id'], (dE(a['dark']['accent'], b['dark']['accent']) + dE(a['dark']['bg'], b['dark']['bg'])) / 2))

# output in the shape the prototypes already read
out = []
for e in data:
    out.append(dict(category=e['scheme'], id=e['id'], name=e['name'], blurb=e['theory'], firstPicks=0, why=e['why'],
        dark=e['dark'], light=e['light'],
        contrast={mode: dict(text=round(e['m_' + mode]['text'], 1), muted=round(e['m_' + mode]['muted'], 1), faint=round(e['m_' + mode]['faint'], 1), acc=round(e['m_' + mode]['acc'], 1), acc2=round(e['m_' + mode]['acc2'], 1)) for mode in ('dark', 'light')},
        accentSeparation={mode: e['m_' + mode]['accSep'] for mode in ('dark', 'light')}))
open('C:/Users/Admin/Desktop/portfolio-zip/portfolio/demo/palettes2.js', 'w', encoding='utf-8').write(
    '// Five purple and cream palettes (2026-12-08). Built in OKLCH from a colour theory scheme and measured:\n'
    '// WCAG contrast, colour blind separation of the two accents. "firstPicks" is 0: no persona run was done on these.\n'
    'window.PALETTES = ' + json.dumps(out, indent=2) + ';\n')
print('written')
