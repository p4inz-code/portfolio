// Five purple and cream palettes (2026-12-08). Built in OKLCH from a colour theory scheme and measured:
// WCAG contrast, colour blind separation of the two accents. "firstPicks" is 0: no persona run was done on these.
window.PALETTES = [
  {
    "category": "Complementary, vivid",
    "id": "violetsaffron",
    "name": "Violet and Saffron",
    "blurb": "Violet (hue 292) against saffron (88), which sit opposite each other on the wheel, so each makes the other look stronger. Cream carries the text. Saffron is kept to small spots so the violet leads.",
    "firstPicks": 0,
    "why": "The loudest of the five. Violet with a deep saffron instead of a lemon yellow keeps it rich and not a toy.",
    "dark": {
      "bg": "#281155",
      "s1": "#301B60",
      "s2": "#3A276C",
      "text": "#F2EBD5",
      "accent": "#FBCB2F",
      "accent2": "#C19FE9",
      "muted": "#CDC2A1",
      "faint": "#AC9F74"
    },
    "light": {
      "bg": "#F9F2D8",
      "s1": "#EDE7CD",
      "s2": "#DFD9BF",
      "text": "#180D32",
      "accent": "#552F9F",
      "accent2": "#7F5400",
      "muted": "#443E62",
      "faint": "#5E577B"
    },
    "contrast": {
      "dark": {
        "text": 13.5,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 8.1,
        "acc2": 5.6
      },
      "light": {
        "text": 16.4,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 6.5,
        "acc2": 4.7
      }
    },
    "accentSeparation": {
      "dark": {
        "deutan": 107.4,
        "protan": 117.9,
        "tritan": 27.7,
        "normal": 112.6
      },
      "light": {
        "deutan": 102.0,
        "protan": 99.9,
        "tritan": 39.8,
        "normal": 107.5
      }
    }
  },
  {
    "category": "Split complementary, earthy",
    "id": "plummustard",
    "name": "Plum and Mustard",
    "blurb": "A red leaning purple, plum (335), with mustard (82) and a clay rose (15) beside it. The rose sits on the plum side, the mustard on the opposite side, so there is warmth and a counterpoint without a hard clash.",
    "firstPicks": 0,
    "why": "Muted and earthy: it reads like a dyed cloth, not a screen. Mustard on plum is the quiet cousin of violet and gold.",
    "dark": {
      "bg": "#1D0919",
      "s1": "#261122",
      "s2": "#311B2C",
      "text": "#F1E7D2",
      "accent": "#E7BA5A",
      "accent2": "#CF7883",
      "muted": "#B6AC95",
      "faint": "#968B73"
    },
    "light": {
      "bg": "#F6EED8",
      "s1": "#EBE3CD",
      "s2": "#DDD5BF",
      "text": "#2D1028",
      "accent": "#6F2563",
      "accent2": "#785300",
      "muted": "#54374E",
      "faint": "#6E5167"
    },
    "contrast": {
      "dark": {
        "text": 15.5,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 8.7,
        "acc2": 5.0
      },
      "light": {
        "text": 14.9,
        "muted": 7.1,
        "faint": 4.7,
        "acc": 6.8,
        "acc2": 4.7
      }
    },
    "accentSeparation": {
      "dark": {
        "deutan": 44.0,
        "protan": 55.9,
        "tritan": 23.8,
        "normal": 56.5
      },
      "light": {
        "deutan": 63.4,
        "protan": 71.8,
        "tritan": 16.6,
        "normal": 74.6
      }
    }
  },
  {
    "category": "Soft near complement, pastel",
    "id": "lilacbutter",
    "name": "Lilac and Butter",
    "blurb": "Lilac (302) and butter (100) at low chroma and high lightness. Hue difference is large but the colours are gentle, so the contrast comes from light against dark ink.",
    "firstPicks": 0,
    "why": "A pastel pair that still passes strict contrast. Pastel purple and yellow usually fails on small text.",
    "dark": {
      "bg": "#302442",
      "s1": "#392D4C",
      "s2": "#443857",
      "text": "#F4F0D1",
      "accent": "#F7E785",
      "accent2": "#CBAFED",
      "muted": "#D6D2B2",
      "faint": "#B2AC8C"
    },
    "light": {
      "bg": "#FCF7D4",
      "s1": "#F0EBC9",
      "s2": "#E2DDBB",
      "text": "#25163B",
      "accent": "#663E9E",
      "accent2": "#655406",
      "muted": "#4C3E64",
      "faint": "#65587E"
    },
    "contrast": {
      "dark": {
        "text": 12.5,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 8.6,
        "acc2": 5.6
      },
      "light": {
        "text": 15.4,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 5.6,
        "acc2": 5.4
      }
    },
    "accentSeparation": {
      "dark": {
        "deutan": 76.7,
        "protan": 82.9,
        "tritan": 20.5,
        "normal": 83.5
      },
      "light": {
        "deutan": 86.5,
        "protan": 91.9,
        "tritan": 21.0,
        "normal": 96.6
      }
    }
  },
  {
    "category": "Cool deep with warm gold, near complement",
    "id": "indigohoney",
    "name": "Indigo and Honey",
    "blurb": "A blue leaning violet, indigo (272), with honey amber (70) and a periwinkle (275). The honey is warmer and more orange than the other yellows here, so it reads as lamp light on a night sky.",
    "firstPicks": 0,
    "why": "The coolest ground of the five and the warmest yellow. It looks like a window lit at night.",
    "dark": {
      "bg": "#010323",
      "s1": "#04092C",
      "s2": "#0A1437",
      "text": "#F3EBD5",
      "accent": "#F7AC4D",
      "accent2": "#8391E2",
      "muted": "#ACA185",
      "faint": "#8D8263"
    },
    "light": {
      "bg": "#F8F0DA",
      "s1": "#ECE4CF",
      "s2": "#DED6C1",
      "text": "#0C1135",
      "accent": "#313DA8",
      "accent2": "#7F4900",
      "muted": "#364062",
      "faint": "#50597B"
    },
    "contrast": {
      "dark": {
        "text": 17.0,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 9.4,
        "acc2": 6.1
      },
      "light": {
        "text": 16.1,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 6.1,
        "acc2": 5.1
      }
    },
    "accentSeparation": {
      "dark": {
        "deutan": 104.4,
        "protan": 100.4,
        "tritan": 62.7,
        "normal": 101.9
      },
      "light": {
        "deutan": 106.7,
        "protan": 98.3,
        "tritan": 59.8,
        "normal": 105.9
      }
    }
  },
  {
    "category": "Complementary, acid",
    "id": "aubergineciron",
    "name": "Aubergine and Citron",
    "blurb": "A magenta leaning purple, aubergine (318), against citron, a yellow with green in it (115), with orchid (325) as the quiet second voice. Citron is the sharpest yellow here and is used sparingly.",
    "firstPicks": 0,
    "why": "The rarest yellow of the five. Citron on aubergine feels like a highlighter on a dark book, so it is the most unusual and the hardest to overuse.",
    "dark": {
      "bg": "#18071D",
      "s1": "#200F26",
      "s2": "#2B1930",
      "text": "#ECE9D2",
      "accent": "#CEDD46",
      "accent2": "#C483C7",
      "muted": "#AEAB91",
      "faint": "#8F8A70"
    },
    "light": {
      "bg": "#F4F1DA",
      "s1": "#E9E5CF",
      "s2": "#DBD8C2",
      "text": "#230E2A",
      "accent": "#6F287E",
      "accent2": "#545B00",
      "muted": "#4F3A56",
      "faint": "#69546F"
    },
    "contrast": {
      "dark": {
        "text": 15.8,
        "muted": 7.0,
        "faint": 4.7,
        "acc": 10.9,
        "acc2": 5.8
      },
      "light": {
        "text": 15.8,
        "muted": 7.1,
        "faint": 4.7,
        "acc": 6.4,
        "acc2": 5.1
      }
    },
    "accentSeparation": {
      "dark": {
        "deutan": 91.5,
        "protan": 110.3,
        "tritan": 33.5,
        "normal": 113.4
      },
      "light": {
        "deutan": 73.5,
        "protan": 85.2,
        "tritan": 29.8,
        "normal": 97.4
      }
    }
  }
];
/* Owner, 14 December 2026: no orange or brown in the palette. Every light second accent is a violet from the
   family (contrast 4.5:1 or better on its page colour). Kept here so re-running palettes2.py does not undo it. */
Object.entries({"violetsaffron": "#7444C6", "plummustard": "#8A35A8", "lilacbutter": "#7040C4", "indigohoney": "#5F45C0", "aubergineciron": "#8838AE"}).forEach(([id, c]) => { const p = window.PALETTES.find((x) => x.id === id); if (p) p.light.accent2 = c; });
