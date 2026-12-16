// The words and pictures of the Painz Browser case study, kept from the earlier page.
export interface Shot { src: string; alt: string; label: string; note: string }
export const PROOF = [
  { part: 'Linux build', state: 'Proven', note: 'Firefox ESR compiled as Painz in about 1.5 hours on GitHub Actions, 82 MB archive, checksum verified.' },
  { part: 'Windows build', state: 'Proven', note: 'Compiled and packaged on a free runner (134 MB). It was built before the interface work, so it proves the pipeline, not the screens.' },
  { part: 'Own name and profile', state: 'Proven', note: 'The program is painz.exe and keeps its own profile folder, so it never opens a Firefox profile.' },
  { part: 'No background calls to Mozilla', state: 'Proven, 90 seconds', note: 'A 90 second idle capture shows them gone. The ten minute capture has not been run.' },
  { part: 'uBlock Origin', state: 'Installed and active', note: 'Bundled at a pinned, checksummed version. The test that it blocks a known ad script is written, not run yet.' },
  { part: 'Square-cornered interface', state: 'Seen in a real window', note: 'Dark palette, vertical tabs and the accent line were captured in CI previews of the real browser.' },
  { part: 'Eight themes, settings, workspaces, command palette, status bar', state: 'Written, with unit tests', note: 'Every theme passes the contrast rules. Not yet seen together in one finished build.' },
  { part: 'Fingerprint levels, Burn, Tor window', state: 'First versions written', note: 'Per-site levels have eight unit tests. The Tor Project\'s pinned bundle is wired in. None has run in a built browser.' },
  { part: 'Windows setup and Linux AppImage', state: 'Written, not run', note: 'The setup verifies every file against a SHA-256 list. Both are unsigned.' },
  { part: 'Download', state: 'None', note: 'There is no release and no tagged version.' },
];
export const SPRINTS = [
  { n: '1', name: 'Foundation', result: 'A branded, private, buildable browser on three platforms' },
  { n: '2', name: 'The interface', result: 'The Painz look and feel' },
  { n: '3', name: 'Privacy features', result: 'Fingerprint levels, Burn and the Tor window' },
  { n: '4', name: 'Distribution and trust', result: 'Installers, updater, website and the public beta' },
  { n: '5', name: 'Beta hardening', result: 'Compatibility, performance, security and languages' },
  { n: '6', name: 'Stable', result: 'An outside audit, signing and the 1.0 release' },
];
export const NOTICE = "Pre-release, no download yet. Painz Browser is in development. A Linux build and a Windows build have compiled as Painz, but nothing has run inside a finished browser, so every privacy claim here is a goal until its test exists. The screenshots below come from the clickable design prototype, and the pages, numbers and tracker counts in them are made up. Please do not install anything from the repository yet.";
export const WHY: string[] = [
  "Most browsers ask you to trade something. Chrome learns what you do. Firefox is kinder but still collects by default. Tor Browser protects you well and is hard to live in. Painz tries to be the one you actually keep open: no telemetry, tracker blocking from the first launch, a separate Tor window when you ask for one, and full use with a screen reader and a keyboard.",
  "It is a fork of Firefox ESR, not a new engine. That keeps a mature engine, strong accessibility and security updates that keep arriving, with a small set of changes on top. There is no account, no cloud and no sponsored content. It is free software under the GPLv3 and is meant to be paid for by donations.",
  "I design the product and make the decisions, and Claude Code does the implementation. The interface was designed and built as a clickable prototype first, so every screen is settled before the engine work reaches it."
];
export const PRINCIPLES: [string, string][] = [
  [
    "Privacy comes first",
    "No telemetry, with a build check meant to confirm it. uBlock Origin and strict tracking protection on from the first launch. Fingerprint protection at three levels that you can lower for one site that breaks. One Burn button closes everything and erases history, cookies and cache."
  ],
  [
    "A Tor window when you want one",
    "A separate window routes through the Tor network, with its own container and colour. It is off by default and starts the Tor daemon only when asked. It is not Tor Browser, and the project says so."
  ],
  [
    "Accessibility is a requirement",
    "Painz keeps everything Firefox already does for screen readers, keyboard use and high contrast. Anything added has to meet WCAG 2.2 AA, every shortcut and menu works from the keyboard, and an automated axe-core audit runs over the website, the prototype and the browser's own pages. It does not replace a real screen reader pass."
  ],
  [
    "Durability comes from Firefox",
    "Painz follows the ESR line, so security fixes keep arriving, and the changes on top are kept small enough to carry forward on every update. Each patch does one thing and says why."
  ],
  [
    "A look of its own",
    "Square corners everywhere, eight built-in palettes (Fracture, Bone, Mocha, Gruvbox, Nord, Tokyo, Terminal and High contrast), vertical tabs, workspaces that keep their own cookies and logins, and a command palette."
  ],
  [
    "Honest wording",
    "A file in the repository lists every public claim and the proof it needs before it is stated as fact. The privacy page says plainly that it is a promise the first release has to keep, not a verified result."
  ]
];
export const SHOTS: Shot[] = [
  {
    "src": "/assets/painz-browser/painz-start.webp",
    "alt": "Painz design prototype: the local start page with a search box, four shortcuts and a vertical tab sidebar.",
    "label": "Start page",
    "note": "a local page, nothing loaded from the internet"
  },
  {
    "src": "/assets/painz-browser/painz-protection.webp",
    "alt": "Painz design prototype: the protection panel open over a demo news site, with three fingerprint-protection levels (Standard, Strict, Tor-level) and a per-site switch.",
    "label": "Protection panel",
    "note": "three levels, saved per site"
  },
  {
    "src": "/assets/painz-browser/painz-tor.webp",
    "alt": "Painz design prototype: a Tor window in cyan showing an onion site.",
    "label": "The Tor window",
    "note": "its own colour so you can tell"
  },
  {
    "src": "/assets/painz-browser/painz-burn.webp",
    "alt": "Painz design prototype: the Burn dialog listing tabs, history, cookies and cache to erase, and what is never touched.",
    "label": "Burn",
    "note": "erase a session in one step"
  },
  {
    "src": "/assets/painz-browser/painz-settings.webp",
    "alt": "Painz design prototype: privacy settings with three fingerprint protection levels.",
    "label": "Privacy settings",
    "note": ""
  },
  {
    "src": "/assets/painz-browser/painz-light.webp",
    "alt": "Painz design prototype in the light Bone palette on a wiki article.",
    "label": "Bone",
    "note": "a light palette"
  },
  {
    "src": "/assets/painz-browser/painz-mocha.webp",
    "alt": "Painz design prototype in the Mocha palette on a shop page.",
    "label": "Mocha",
    "note": "one of eight palettes"
  },
  {
    "src": "/assets/painz-browser/painz-hero.webp",
    "alt": "Painz design prototype: the start page in the dark Fracture theme with a vertical tab sidebar, a bookmarks bar, a status bar and the shattered violet disc logo.",
    "label": "Fracture",
    "note": "the default dark theme"
  }
];
export const NOT: string[] = [
  "Tor Browser's anonymity comes from millions of people looking identical. The Painz Tor window routes through Tor, but with far fewer users it cannot promise the same anonymity. If your safety depends on it, use Tor Browser.",
  "Painz Browser is not affiliated with or endorsed by Mozilla. Firefox is a trademark of Mozilla. The code includes parts of Firefox used under the Mozilla Public License 2.0."
];
export const BUILT: string[] = [
  "A patch series, a privacy configuration, branding and interface code. GitHub Actions downloads the official Firefox ESR source, checks its SHA-256, applies the changes and builds, because a Firefox build takes hours and a lot of disk. Nothing in the repository is a copy of Firefox. The pinned version is Firefox ESR 153.8.0, uBlock Origin 1.77.4 and the Tor Project's expert bundle 16.0.3, each with a checked hash.",
  "Safe Browsing is switched off, and the project says so plainly. Nothing is code signed yet, and there is no in-app updater. Builds, captures and tests run on GitHub Actions, and a release is only drafted if the install test, the browser tests, a 600 second idle privacy capture and the accessibility audit all pass."
];
export const ROADMAP: string[] = [
  "One milestone is roughly one working week of one full-time developer, including testing, and each sprint ends with a review gate. The roadmap's own estimate to a stable 1.0 is about 60 weeks, with a public beta around week 40, and it gives a realistic range of 10 to 20 months. Sprints 1 to 4 are running in parallel."
];
export const TRY = "You can try the prototype in your own browser at p4inz-code.github.io/painz-browser/app.html. Nothing is installed and nothing leaves your computer. Press Ctrl+K for the command palette and Alt+B for Burn.";
export const PROOF_NOTE = "This follows the repository's own roadmap, last updated 5 December 2026. \"Proven\" means it ran in a real build. \"Written\" means the code exists and has passed the checks that can run without a build.";
