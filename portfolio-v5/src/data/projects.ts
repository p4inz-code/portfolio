/**
 * Single source of truth for every project on the site.
 * Pages import from here, never hard-code project metadata.
 *
 * Keeping this as TypeScript (not JSON) so we get autocomplete + type-checking
 * on every field, and can compute derived views (featured-only, by-status, etc.)
 * without duplicating data.
 */

export type ProjectStatus =
  | { kind: 'active'; label: string }
  | { kind: 'beta'; label: string }
  | { kind: 'released'; label: string }
  | { kind: 'final'; label: string }
  | { kind: 'polish'; label: string }
  | { kind: 'onHold'; label: string }
  | { kind: 'testing'; label: string }
  | { kind: 'comingSoon'; label: string };

export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: ProjectStatus;
  tags: string[];
  metaTags: string[];       // shown next to status pill on case study hero
  featured: boolean;        // homepage feature
  order: number;            // sort order (lower = earlier)
  href: string;             // internal route OR external URL
  isExternal: boolean;
  links: ProjectLink[];
  license?: string;
  stack?: string[];
  /** Only where the project's own description states it, never inferred. */
  platforms?: string[];
  /** Owner-confirmed: a release is on the way. No dates, no promises of detail. */
  comingSoon?: string;
  /** What it costs, where that is known and worth stating. Used by the chat. */
  pricing?: string;
  role?: string;
  started?: string;
  currentVersion?: string;
  nextMilestone?: string;
  notes?: string;
  /** Real media for the showcase. 'banner' = brand art from the project README,
   *  'mockup' = design-deck slide, 'screenshot' = real UI capture,
   *  'video' = real screen recording (src is the poster frame). */
  media?: {
    src: string;
    alt: string;
    kind: 'banner' | 'mockup' | 'screenshot' | 'video';
    ratio: string;
    label?: string;
    video?: { mp4: string; webm: string };
  };
  /** Sub-theme applied on the showcase chapter and on the project's own page. */
  scene?: 'nexus' | 'kanvaz' | 'ascent' | 'mission' | 'pursue';
  /** Which bucket this shows up in on /work's "Web / App / CLI / OS" index.
   *  Left unset for things that don't fit one of those four cleanly
   *  (the game, the AI-skill packs, the methodology library). */
  category?: 'web' | 'app' | 'cli' | 'os';
}

/** True for licenses that let anyone fork and redistribute. Proprietary and source-available do not. */
export const isOpenLicense = (license?: string): boolean => !!license && license !== 'Proprietary' && license !== 'Source-available';

export const PROJECTS: Project[] = [
  {
    slug: 'mission-os',
    name: 'Mission OS',
    tagline: 'A privacy-first Linux OS built for developers, designers, and systems engineers who ship.',
    description:
      'A privacy-first, offline-first Linux operating system built on Debian Stable and KDE Plasma. The other priorities are security and portability. It ships hardened by default: sysctl hardening and Mission OS\'s Rust system services are switched on during install, with no post-install script needed. The installer is Calamares, customized with Mission OS branding and a Python post-install module. No telemetry, ever.',
    status: { kind: 'onHold', label: 'On Hold · Open Beta' },
    tags: ['Linux', 'GPLv3', 'Privacy'],
    metaTags: ['Debian Stable', 'KDE Plasma', 'Rust', 'GPLv3'],
    media: { src: '/assets/banners/mission-os.webp', alt: 'GitHub repository card for p4inz-code/mission-os.', kind: 'banner', ratio: '1200 / 600' },
    scene: 'mission',
    category: 'os',
    featured: false,
    order: 4.4,
    href: '/mission-os',
    isExternal: false,
    links: [{ label: 'View on GitHub', href: 'https://github.com/p4inz-code/mission-os', external: true }],
    license: 'GPLv3',
    stack: ['Debian Stable', 'KDE Plasma (Wayland)', 'Rust', 'Calamares (customized)', 'GitHub Actions'],
    role: 'Founder, designer, developer, systems engineer',
    started: '2026',
    currentVersion: 'Open Beta',
    nextMilestone: 'On hold while other products take priority. Roadmap tracked in the repo for when work resumes.',
    notes: 'Shipped as an Open Beta in August 2026, then paused. Installer is Calamares (standard Welcome, Locale, Keyboard, Partition, Users, Summary, Finished flow) rather than a fully bespoke installer application; Mission OS-specific hardening runs automatically after the main install completes, via a Python post-install module, not through an interactive trade-off screen.',
  },
  {
    slug: 'nexus',
    name: 'Nexus',
    tagline: 'Your private files, sealed behind one password.',
    description:
      'Encrypted personal vault for Windows. AES-256-GCM authenticated encryption with Argon2id key derivation. Windows Hello unlock, in-app SHA-256-verified updater, portable mode. Fully offline, zero telemetry. Source is proprietary; public repo hosts releases and Discord community only.',
    status: { kind: 'active', label: 'Active · v10.12.5' },
    category: 'app',
    tags: ['WPF', 'AES-256-GCM'],
    metaTags: ['Windows Desktop', 'AES-256-GCM', 'Fully Offline'],
    featured: false,
    order: 4.2,
    media: { src: '/assets/nexus/nexus-v11-01-card.webp', alt: 'Nexus v11 lock screen mockup: a split window with the Nexus brand and four trust pillars on the left, and an Unlock your vault form with Windows Hello on the right.', kind: 'mockup', ratio: '1400 / 883', label: 'v11 design mockup' },
    scene: 'nexus',
    href: '/nexus',
    isExternal: false,
    links: [
      { label: 'Website', href: 'https://p4inz-code.github.io/nexus-desktop/', external: true },
      { label: 'Releases on GitHub', href: 'https://github.com/p4inz-code/nexus-desktop', external: true },
      { label: 'Join Beta on Discord', href: 'https://discord.gg/8UKt8s5FbW', external: true },
    ],
    license: 'Proprietary',
    stack: ['C#', '.NET 8', 'WPF', 'AES-256-GCM', 'Argon2id'],
    platforms: ['Windows'],
    role: 'Sole engineer',
    started: 'March 2026',
    currentVersion: 'v10.12.5',
    nextMilestone: 'Development has reopened after a pause. The latest public build is still v10.12.5, and there is no release date for the next version yet.',
    notes: 'Flagship commercial product of P4inz Interactive Labs. Source is proprietary; the public repo hosts releases and community discussion only. The next version (v11) is a full UI redesign. Development has reopened after a pause, and the latest public build is v10.12.5.',
  },
  {
    slug: 'kanvaz',
    name: 'Kanvaz',
    tagline: 'Your references, connected.',
    description:
      'A free, open-source, offline reference board for VFX and 3D artists. Drop in images, GIFs, video, audio, PDFs, PureRef boards and live 3D models (glTF, OBJ, FBX, STL, USD and more), link cards with typed connections and see them as a graph in Map View, draw straight onto the board, share one card across several boards, and start from 21 templates. It has a floating toolbar called the island, rich-text notes, a Task Tracker, MoodLock (a read-only, always-on-top view for working from references) and a built-in Doctor for when something goes wrong. A plugin system includes a local-only MCP Bridge: an AI agent can read and edit the active board, off by default and reversible with undo. Windows, macOS and Linux. MIT licensed, no account, no telemetry.',
    status: { kind: 'active', label: 'Flagship · Active · v9.9.7' },
    category: 'app',
    tags: ['Electron', 'MIT'],
    metaTags: ['Electron', 'MIT', 'Open Source'],
    featured: true,
    order: 1,
    media: { src: '/assets/kanvaz/kanvaz-showcase-dark.webp', alt: 'Kanvaz reference board in the dark theme: image, note, color and URL cards joined by a Related To connection.', kind: 'screenshot', ratio: '1960 / 1224' },
    scene: 'kanvaz',
    href: '/kanvaz',
    isExternal: false,
    links: [
      { label: 'Website', href: 'https://p4inz-code.github.io/kanvaz/', external: true },
      { label: 'View on GitHub', href: 'https://github.com/p4inz-code/kanvaz', external: true },
      { label: 'Download latest', href: 'https://github.com/p4inz-code/kanvaz/releases/latest', external: true },
      { label: 'User guide', href: 'https://p4inz-code.github.io/kanvaz/guide/', external: true },
    ],
    license: 'MIT',
    stack: ['Electron', 'vanilla JS'],
    platforms: ['Windows', 'macOS', 'Linux'],
    role: 'Sole engineer + designer',
    started: 'June 2026',
    currentVersion: 'v9.9.7',
    comingSoon: 'Next release coming soon.',
    nextMilestone: 'Shipping most weeks, driven by user feedback and a public beta lab on GitHub. No fixed roadmap.',
    notes: 'v9.9.7 (7 Dec 2026) added a Text tool to the island toolbar. v9.9.2 (7 Dec) brought a small Home window, rich-text notes and text cards, rotating a card from its corner, a high-contrast theme, 21 rebuilt templates, zoom on a 250-card board going from 17 to 60 frames a second, and a PureRef 2.x reader that brings in every picture. v9.9.0 (5 Dec) replaced the second toolbar row with the floating island, made drawing a tool on the board (Scratch Board is no longer a separate view), added the Kanvaz Doctor inside the app, and replaced the system drop-downs, number boxes, check boxes and message boxes with Kanvaz\'s own. v9.8.9 (4 Dec) added Crop and a new Windows setup window, and v9.8.10 made that window show only real values after a demo number slipped into it. v9.8.5 to v9.8.8 (13 Nov to 2 Dec) added copy, cut and paste for cards, image resize, grid-line fixes and working one-click installs for the official plugins. v9.8.4 (10 Nov) moved to Electron 45 and refreshed the guide site; v9.8.3 (5 Nov) made the guide a searchable site, introduced Kanvaz Mini as a separate smaller app and moved to Electron 44.10.0 for two security advisories. Earlier in the 9.8 line came MoodLock (v9.8.1 and v9.8.2), overwrite protection for boards on shared drives and a reading-order Presentation Mode (v9.8.0), and before that the AI Export plugin (v9.7.0), Map View and the first drawing layer (v9.5.0), and OBJ, HDR, EXR and Krita previews (v9.2 to v9.4). Screenshots and the loop clip on the case study page are the current ones from the repository, taken on v9.9.2 and v9.9.3.',
  },
  {
    slug: 'pursue-os',
    name: 'Pursue OS',
    tagline: 'One operating system for the investigation workflow.',
    description:
      'Investigation-focused Linux OS for OSINT, DFIR, secure research, intelligence gathering, and evidence-driven workflows. It has two main interfaces: the Investigation Terminal and the Investigation Browser, which has Tor built in. Case Vault uses content-addressed SHA-256 storage with an append-only, hash-chained audit trail. Apache 2.0. Built by P4inz. Core V1 implementation is complete: a candidate ISO exists and has passed automated QEMU boot and live-flow validation. It is not a public download yet; hardware and manual testing is the current phase.',
    status: { kind: 'active', label: 'Active · V1 Beta (hardware testing)' },
    tags: ['Linux', 'OSINT', 'Apache 2.0'],
    metaTags: ['Linux', 'OSINT & DFIR', 'Apache 2.0'],
    media: { src: '/assets/banners/pursue-os.webp', alt: 'GitHub repository card for p4inz-code/pursue-os.', kind: 'banner', ratio: '1200 / 600' },
    scene: 'pursue',
    category: 'os',
    featured: true,
    order: 2,
    href: '/pursue-os',
    isExternal: false,
    links: [{ label: 'View on GitHub', href: 'https://github.com/p4inz-code/pursue-os', external: true }],
    license: 'Apache 2.0',
    stack: ['Rust', 'Linux', 'Terminal-focused', 'Tor', 'Local AI (optional)'],
    role: 'Creator and sole developer',
    started: '2026',
    currentVersion: 'V1 Beta',
    comingSoon: 'Public release coming very soon, after hardware testing.',
    nextMilestone: 'Hardware and manual testing on real devices, following a clean automated QEMU cold-boot pass. Candidate ISO built directly from the verified source tree; not yet hosted as a GitHub release download.',
    notes: 'Test results: 348/348 (Phase 9) and 310/310 (Phase 10) workspace tests passing, a 19/19 adversarial security suite (path traversal, blob/manifest tampering, hash breaks, framing attacks all fail closed), clean clippy + cargo fmt, and a 7/7 live investigation flow (case creation through cryptographic case verification) passing inside QEMU. Desktop is Sway on Debian 13 Trixie. "No ISO yet" was true when last recorded and is no longer true.',
  },
  {
    slug: 'veris',
    name: 'Veris',
    tagline: 'Investigate. Correlate. Explain. Trust.',
    description:
      'Deterministic, offline-first CLI security scanner published as veris-cli on npm (`npx veris-cli scan`). 100% reproducible: identical inputs always produce identical findings, evidence, and risk scores, no network calls, no telemetry. Interactive terminal scan session, a browser-based investigation dashboard with zero-dependency HTML export, CI security gates with configurable policy thresholds, AI-assisted rule authoring with deterministic validation, and a sandboxed plugin ecosystem with Merkle SHA-256 integrity verification.',
    status: { kind: 'onHold', label: 'Maintenance Mode · v1.2.1' },
    category: 'cli',
    tags: ['TypeScript', 'Offline-First'],
    metaTags: ['TypeScript', 'Node.js', 'npm', 'CLI'],
    featured: false,
    order: 4.6,
    media: { src: '/assets/banners/veris.webp', alt: 'Veris banner art: a dark desk with a monitor showing an investigation session for sample.exe, with the title Veris, Explainable Investigation Platform.', kind: 'banner', ratio: '16 / 9' },
    href: 'https://github.com/p4inz-code/veris',
    isExternal: true,
    links: [
      { label: 'View on GitHub', href: 'https://github.com/p4inz-code/veris', external: true },
      { label: 'Package on npm', href: 'https://www.npmjs.com/package/veris-cli', external: true },
    ],
    license: 'Proprietary',
    stack: ['TypeScript', 'Node.js', 'SQLite', 'Handlebars'],
    role: 'Sole engineer',
    started: '29 June 2026',
    currentVersion: 'v1.2.1',
    nextMilestone: 'Repo\'s own README calls this "production hold / maintenance only" as of v1.2.0. v1.2.1 was a terminal-lifecycle bug fix on top of that; no new feature work planned.',
    notes: 'Veris went from v1.0.0 to v1.2.1 in Sept 2026. v1.2.0 shipped the CI gates, AI rule authoring, investigation dashboard, and plugin marketplace foundation in one release; v1.2.1 was a follow-up fix for the terminal session header. The case study on this site still describes the pre-v1.2 shape and needs a proper rewrite.',
  },
  {
    slug: 'ascent',
    name: 'Project Ascent',
    tagline: 'A climber, a rotten tower, and levels that re-roll every time you die.',
    description:
      'A hard, free 2D platformer built in Godot 4, with 40 levels in 8 acts and a boss every fifth level. From level 6 on, a level rebuilds itself every time you die, and a bot plays each new roll first to prove it can be beaten. You have the whole moveset from the start (run, jump, wall jump, dash, slide, ground pound, wall run, ledge grab, grapple and slash), three health cells, an Endless mode, and PIP, the AI in your suit, who comments on how you are doing. No accounts, ads or tracking: the only network traffic is a daily update check you can turn off. Free and open source. Windows, macOS, Linux and browser (playable on itch.io) from one codebase.',
    status: { kind: 'active', label: 'Redesign in Development · v0.18.0' },
    tags: ['Godot 4', 'GDScript', 'Platformer', 'Game'],
    metaTags: ['Godot 4', 'GDScript', 'Cross-Platform'],
    featured: true,
    order: 3,
    media: { src: '/assets/ascent/ascent-loop-poster.webp', alt: 'Captures from Project Ascent fading from one level into the next: a white-suited astronaut running over a lava lake, through a storm with lightning rods, past a row of green pools, across the red Core, and through an Endless stage.', kind: 'video', ratio: '1600 / 646', video: { mp4: '/assets/ascent/ascent-loop.mp4', webm: '/assets/ascent/ascent-loop.webm' } },
    scene: 'ascent',
    href: '/ascent',
    isExternal: false,
    links: [
      { label: 'Play on itch.io', href: 'https://p4inz-code.itch.io/project-ascent', external: true },
      { label: 'View on GitHub', href: 'https://github.com/p4inz-code/project-ascent', external: true },
      { label: 'Latest release', href: 'https://github.com/p4inz-code/project-ascent/releases/latest', external: true },
    ],
    license: 'GPL-3.0',
    stack: ['Godot 4', 'GDScript', 'Python (launcher)'],
    platforms: ['Windows', 'macOS', 'Linux', 'Browser (itch.io)'],
    role: 'Creative direction, design, and QA (implementation via Claude Code)',
    started: 'August 2026',
    currentVersion: 'v0.18.0',
    nextMilestone: 'The redesign is still in development. v0.18.0 (18 November 2026) is the official test release and is free to play on itch.io and GitHub. Work toward v1.0.0 continues, and the repo roadmap lists what is done, what is tested and what is still open.',
    notes: 'Went from first playable (v0.1.0) to a full 25-level campaign with cross-platform exports in about a week, and is now being redesigned into 40 levels and 8 bosses. The v0.18.0 test release adds updates inside the game: a daily check, a SHA-256 comparison against the published checksum, and a rollback copy if anything fails. More than 100 automated test scripts, including a bot-proven pass on every rolled level and a check that no jump asks for more rise than the player can deliver.',
  },
  {
    slug: 'painz-browser',
    name: 'Painz Browser',
    tagline: 'A browser that keeps quiet.',
    description:
      'A free, open-source, private and accessible browser built on Firefox ESR. The aim: no telemetry, tracker blocking from the first launch, three fingerprint-protection levels you can lower for one site, an optional separate Tor window, a Burn button that erases a session in one step, and Firefox\'s own accessibility kept intact. The interface was designed and built as a clickable prototype first. The engine work is under way on GitHub Actions: a Linux build and a Windows build have compiled as Painz, but nothing has run inside a finished browser yet and there is no download. GPLv3.',
    status: { kind: 'active', label: 'In Development · Pre-release' },
    category: 'app',
    tags: ['Firefox', 'Privacy', 'Browser', 'Open Source'],
    metaTags: ['Firefox ESR', 'GPLv3', 'No download yet'],
    featured: true,
    order: 4,
    media: { src: '/assets/painz-browser/painz-hero.webp', alt: 'Painz Browser design prototype: the start page with a vertical tab sidebar, a bookmarks bar, a search box and a shattered violet disc logo, in the dark Fracture theme.', kind: 'mockup', ratio: '1400 / 900', label: 'Interactive design prototype' },
    href: '/painz-browser',
    isExternal: false,
    links: [
      { label: 'Website', href: 'https://p4inz-code.github.io/painz-browser/', external: true },
      { label: 'Try the design prototype', href: 'https://p4inz-code.github.io/painz-browser/app.html', external: true },
      { label: 'View on GitHub', href: 'https://github.com/p4inz-code/painz-browser', external: true },
      { label: 'Roadmap', href: 'https://github.com/p4inz-code/painz-browser/blob/main/docs/ROADMAP.md', external: true },
    ],
    license: 'GPL-3.0',
    stack: ['Firefox ESR 153.8.0', 'JavaScript', 'Python', 'GitHub Actions'],
    platforms: ['Windows', 'Linux', 'macOS (planned)'],
    role: 'Creative direction, design and product decisions (implementation with Claude Code)',
    started: 'December 2026',
    nextMilestone: 'Pre-release: there is no download or tagged release yet. Sprints 1 to 4 (foundation, interface, privacy features, installers and a public beta) are being built in parallel. The roadmap puts a stable 1.0 about 60 weeks out, with a public beta around week 40, and says the realistic range is 10 to 20 months.',
    notes: 'Repository opened 3 December 2026. It holds only our changes, not a copy of Firefox: a patch series, a privacy configuration, branding and interface code. GitHub Actions downloads the official Firefox ESR source, checks its SHA-256, applies the changes and builds. Proven so far in CI: a Linux build compiled as Painz (82 MB archive), a Windows build compiled and packaged (134 MB, before the interface work), the program has its own name and profile folder, Mozilla background connections are gone in a 90 second idle capture, and uBlock Origin installs and is active. Written but not yet proven in a running build: the eight themes, vertical tabs and workspaces, the command palette, the status bar, per-site fingerprint levels, Burn, the Tor window (Tor Project bundle 16.0.3), the Windows setup and the Linux AppImage. It is not Tor Browser and says so, and it is not affiliated with Mozilla. The screenshots on the case study page are from the clickable design prototype, not from a finished browser.',
  },
  {
    slug: 'obscura',
    name: 'Obscura',
    tagline: 'Luau AST toolkit for Roblox developers.',
    description:
      'Open-source Luau code protection toolkit for Roblox developers. AST-based transformations, free forever, no telemetry, no vendor lock-in. MIT licensed. Shipped v1.0.0 with the full test suite green: 340/340 passing.',
    status: { kind: 'released', label: 'Released · v1.0.0' },
    category: 'cli',
    tags: ['Luau', 'MIT'],
    metaTags: ['Luau', 'MIT', 'Roblox'],
    featured: false,
    order: 6,
    media: { src: '/assets/banners/obscura.webp', alt: 'Obscura banner art: a dark desk with a monitor showing an AST visualizer and transformation pipeline, with the title Obscura, Luau Protection Toolkit.', kind: 'banner', ratio: '16 / 9' },
    href: 'https://github.com/p4inz-code/obscura',
    isExternal: true,
    links: [{ label: 'View on GitHub', href: 'https://github.com/p4inz-code/obscura', external: true }],
    license: 'MIT',
    stack: ['Luau', 'AST transformations', 'TypeScript', 'C++'],
    role: 'Sole engineer',
    started: '2026',
    currentVersion: 'v1.0.0',
    nextMilestone: 'Maintenance + ongoing feature work driven by community requests',
    notes: 'v1.0.0 shipped with all 340 tests passing.',
  },
  {
    slug: 'glint',
    name: 'Glint',
    tagline: 'Brightness and volume, sharpened.',
    description:
      'Native brightness and volume tray utility for Windows, no Electron, sub-second cold start. Per-monitor brightness over DDC/CI and WMI with automatic hot-plug detection, a master and per-app volume mixer, global hotkeys, and automatic recovery when a monitor drops out. Free forever, zero telemetry.',
    status: { kind: 'released', label: 'Released · v1.1.0' },
    category: 'app',
    tags: ['.NET 8', 'Windows', 'Utility'],
    metaTags: ['.NET 8', 'Avalonia', 'Windows'],
    media: { src: '/assets/banners/glint.webp', alt: 'GitHub repository card for p4inz-code/glint.', kind: 'banner', ratio: '1200 / 600' },
    featured: false,
    order: 7,
    href: 'https://github.com/p4inz-code/glint',
    isExternal: true,
    links: [{ label: 'View on GitHub', href: 'https://github.com/p4inz-code/glint', external: true }],
    license: 'MIT',
    stack: ['C#', '.NET 8', 'Avalonia'],
    platforms: ['Windows'],
    role: 'Sole engineer',
    started: '2026',
    currentVersion: 'v1.1.0',
    nextMilestone: 'No committed roadmap beyond the current release.',
  },
  {
    slug: 'mink',
    name: 'MINK',
    tagline: 'A programming language that compiles to one native Windows .exe.',
    description:
      'A compiled programming language for Windows x86-64, written from scratch in Rust with no dependencies: its own lexer, parser, type system, optimizer, native code generator and runtime. A program compiles to one standalone .exe that imports only Windows system libraries, so there is no interpreter, virtual machine, linker or C compiler to install. The compiler checks ownership and borrows, and a 27-module standard library covers files, processes, networking, TLS, SQLite, ZIP, threads and async. It also has a package manager, a test runner, a REPL, a formatter and a language server. Windows 10 and newer only. Apache 2.0.',
    status: { kind: 'released', label: 'Released · v1.0.5' },
    category: 'cli',
    tags: ['Rust', 'Compilers', 'Systems'],
    metaTags: ['Rust', 'Compiler', 'Apache 2.0'],
    media: { src: '/assets/banners/mink.webp', alt: 'The MINK logo, a line drawing of a mink, next to the name MINK in white on a dark background.', kind: 'banner', ratio: '1200 / 600' },
    featured: false,
    order: 9,
    href: 'https://github.com/p4inz-code/mink',
    isExternal: true,
    links: [
      { label: 'Website', href: 'https://p4inz-code.github.io/mink/', external: true },
      { label: 'View on GitHub', href: 'https://github.com/p4inz-code/mink', external: true },
      { label: 'Package on npm', href: 'https://www.npmjs.com/package/@p4inz-code/mink', external: true },
    ],
    license: 'Apache 2.0',
    stack: ['Rust', 'x86-64 native codegen (PE)', 'No external toolchain'],
    platforms: ['Windows 10+ (x64)'],
    role: 'Sole engineer',
    started: '2026',
    currentVersion: 'v1.0.5',
    nextMilestone: 'v1.1.0 is planned as the release where you can build, install, debug and package a real Windows app. Linux is frozen: the backend is still in the source but unmaintained, and MINK supports Windows 10 and newer only.',
    notes: 'v1.0.0 shipped on 24 August 2026 with 1,928 compiler tests. Between v1.0.1 and v1.0.4 it gained regex, TLS networking, DEFLATE and zip, real threads, an async runtime, a package manager, a test runner and a REPL, and a Linux x86-64 backend that is now frozen. v1.0.5 (22 Nov 2026) is the first release that behaves like a normal Windows language: .mink files get an icon and right-click Run, Check, Build and Edit entries, a setup program installs without administrator rights, and there is mink setup, mink upgrade (it checks GitHub only when you run it and verifies the SHA-256), mink fmt, mink lsp (a language server) and icons in built programs. The test suite stands at 3,640 passing across 100 suites, with 10 intentionally ignored long soaks. The npm package is @p4inz-code/mink. MINK also has its own website with searchable docs, downloads, examples and benchmarks.',
  },
  {
    slug: '3d-ref-skills',
    name: '3D Ref Skills',
    tagline: 'Reference engineering for 3D artists.',
    description:
      'Nine AI skills for the reference stage of 3D work: silhouette, ortho, materials, scale and detail briefs before you open your DCC. Works with Claude, Cursor, Codex and Gemini, and with any DCC or engine. MIT-licensed.',
    status: { kind: 'released', label: 'Live · Open Source' },
    tags: ['Open Source', 'AI Skills'],
    metaTags: ['Open Source', 'AI Skills', '3D & VFX'],
    featured: false,
    order: 8,
    href: 'https://github.com/p4inz-code/3d-ref-skills',
    isExternal: true,
    links: [{ label: 'View on GitHub', href: 'https://github.com/p4inz-code/3d-ref-skills', external: true }],
    license: 'MIT',
    stack: ['Markdown skill files', 'Agent-agnostic'],
    role: 'Creator',
    started: '2026',
    currentVersion: 'v3.0.0',
    nextMilestone: 'Ongoing content expansion',
  },
  {
    slug: 'anifx-fest',
    name: 'AniFX Fest 2026',
    tagline: 'Festival site for a two-day creative competition.',
    description:
      'The website for AniFX 2026, a creative festival run by the School of Creative Studies at DY Patil Deemed to be University, Navi Mumbai (23 to 24 October 2026). One site for five competitions (film festival, a 100-hour game jam, VALORANT, FC26 and character design) with per-event pages, registration, FAQs and contact channels grouped by event. Designed and built with one of my teachers/seniors from the program.',
    status: { kind: 'released', label: 'Live · Event site' },
    tags: ['Web', 'Event site', 'Firebase'],
    metaTags: ['Web', 'Event site', 'Client work'],
    category: 'web',
    featured: false,
    order: 10,
    href: 'https://anifx-fest.com/',
    isExternal: true,
    links: [{ label: 'Visit the site', href: 'https://anifx-fest.com/', external: true }],
    stack: ['Web', 'Firebase Hosting'],
    role: 'Designer and developer (with a teacher/senior from the program)',
    started: '2026',
    nextMilestone: 'Live for the festival on 23 to 24 October 2026.',
  },
  {
    slug: 'kalasadhana',
    name: 'Kalasadhana Academy',
    tagline: 'Website for a performing-arts academy in Kharghar.',
    description:
      'A full production website for Kalasadhana Academy of Performing Arts, a music academy in Kharghar, Navi Mumbai teaching Western instruments (Trinity College London) and Hindustani vocal and tabla. Course information, faculty, studio facilities, gallery, exam resources and contact, built and launched for the academy.',
    status: { kind: 'released', label: 'Live · Client site' },
    tags: ['Web', 'Client work'],
    metaTags: ['Web', 'Client work', 'Live'],
    category: 'web',
    featured: false,
    order: 11,
    href: 'https://kalasadhana-navimumbai.in/',
    isExternal: true,
    links: [{ label: 'Visit the site', href: 'https://kalasadhana-navimumbai.in/', external: true }],
    stack: ['Web'],
    role: 'Designer and developer',
    started: '2026',
    nextMilestone: 'Maintained for the academy.',
  },
  {
    slug: 'crossport',
    name: 'CrossPort',
    tagline: 'Move files between drives, and prove what landed.',
    description:
      'A free, offline Windows file-transfer utility: copy and move files between mounted volumes, review a dry-run plan before anything moves, and verify what landed (a size check, or optional SHA-256). Conflict handling (Replace, Skip, Rename), live progress with pause and resume. No account, no telemetry, no background sync. Windows 10 (1607+) and 11, 64-bit, with NSIS and MSI installers on GitHub Releases; Linux and macOS are application foundation only.',
    status: { kind: 'released', label: 'Released · v1.1.2' },
    category: 'app',
    tags: ['Utility', 'Windows'],
    metaTags: ['Windows', 'Tauri', 'Apache 2.0'],
    media: { src: '/assets/banners/crossport.webp', alt: 'GitHub repository card for p4inz-code/Crossport.', kind: 'banner', ratio: '1200 / 600' },
    featured: false,
    order: 12,
    href: 'https://github.com/p4inz-code/Crossport',
    isExternal: true,
    links: [
      { label: 'View on GitHub', href: 'https://github.com/p4inz-code/Crossport', external: true },
      { label: 'Download latest', href: 'https://github.com/p4inz-code/Crossport/releases/latest', external: true },
    ],
    // Framework confirmed by the repo's own topics (tauri, react, rust,
    // typescript) and its README (the installer bootstraps WebView2).
    license: 'Apache 2.0',
    stack: ['Rust', 'TypeScript', 'React', 'Tauri'],
    platforms: ['Windows'],
    role: 'Sole engineer',
    started: '2026',
    currentVersion: 'v1.1.2',
    nextMilestone: 'No committed roadmap. Windows is the only packaged platform today; Linux and macOS exist as application foundation only.',
    notes: 'Went from a paused foundation build to published releases in September 2026: v1.1.1 (29 Sept) and v1.1.2 (30 Sept, a corrective release that fixed two defects). v1.1.2 moved the license to Apache 2.0; v1.1.1 and earlier were published under MIT and remain under it.',
  },
  {
    slug: 'draft',
    name: 'DRAFT',
    tagline: 'Sketch it. The agent sees exactly what you sketched.',
    description:
      'A cross-platform visual workspace built to hand structured canvas context to MCP-compatible AI agents as live data, not a screenshot or a typed-out description after the fact. Especially suited to game and level design, but works the same way for UI mockups, software architecture diagrams, and storyboards. Not a drawing app, an image generator, or a whiteboard clone.',
    status: { kind: 'onHold', label: 'On Hold · v0.1.0' },
    category: 'app',
    tags: ['MCP', 'Desktop'],
    metaTags: ['Cross-Platform', 'MCP', 'Pre-v1'],
    media: { src: '/assets/banners/draft.webp', alt: 'GitHub repository card for p4inz-code/Draft.', kind: 'banner', ratio: '1200 / 600' },
    featured: false,
    order: 13,
    href: 'https://github.com/p4inz-code/Draft',
    isExternal: true,
    links: [{ label: 'View on GitHub', href: 'https://github.com/p4inz-code/Draft', external: true }],
    license: 'Source-available',
    stack: ['Rust', 'TypeScript'],
    role: 'Sole engineer',
    started: '2026',
    currentVersion: 'v0.1.0',
    nextMilestone: 'On hold for now. v0.1.0 is the latest release, and the app is real and working but not yet feature-complete.',
  },
  {
    slug: 'reference-engineering',
    name: 'Reference Engineering',
    tagline: 'The methodology behind 3D Ref Skills, written down properly.',
    description:
      'The canonical free library and methodology for Reference Engineering: the systematic discipline of collecting, organizing, analyzing, and applying references to inform production decisions, across any field with a production phase, not just 3D. Defines the methodology, proves it with worked examples, and provides the underlying tools that 3D Ref Skills packages as AI skills.',
    status: { kind: 'released', label: 'Live · Open Source' },
    tags: ['Open Source', 'Methodology'],
    metaTags: ['Open Source', 'Documentation'],
    featured: false,
    order: 15,
    href: 'https://github.com/p4inz-code/reference-engineering',
    isExternal: true,
    links: [{ label: 'View on GitHub', href: 'https://github.com/p4inz-code/reference-engineering', external: true }],
    license: 'MIT',
    role: 'Creator',
    started: '2026',
    nextMilestone: 'Ongoing documentation and worked-example expansion.',
  },
  {
    slug: 'kanvaz-mini',
    name: 'Kanvaz Mini',
    tagline: 'A small reference window that stays on top of your work.',
    description:
      'The quick version of Kanvaz: a small, always-on-top reference window for images and GIFs. Drop, paste or open images, then move, scale, rotate, flip and arrange them into rows. Grayscale checks values, a Palette shows the main colors of your pictures, Guides overlay thirds, a center cross or the golden ratio, and a click-through tracing mode lets you draw over a reference. Export saves the whole board as one PNG. It opens PureRef .pur boards and saves single .kmini files. Free, MIT-licensed, and it never uses the network. It is a separate app from Kanvaz, not a mode inside it.',
    status: { kind: 'released', label: 'Released · v0.2.0' },
    category: 'app',
    tags: ['Electron', 'MIT', 'Windows', 'Linux'],
    metaTags: ['Electron', 'MIT', 'Open Source'],
    media: { src: '/assets/kanvaz-mini/kanvaz-mini-board.webp', alt: 'Kanvaz Mini showing eight reference images arranged into rows.', kind: 'screenshot', ratio: '1000 / 640' },
    featured: false,
    order: 16,
    href: 'https://github.com/p4inz-code/kanvaz-mini',
    isExternal: true,
    links: [
      { label: 'View on GitHub', href: 'https://github.com/p4inz-code/kanvaz-mini', external: true },
      { label: 'Download latest', href: 'https://github.com/p4inz-code/kanvaz-mini/releases/latest', external: true },
      { label: 'Guide page', href: 'https://p4inz-code.github.io/kanvaz/guide/kanvaz-mini.html', external: true },
    ],
    license: 'MIT',
    stack: ['Electron', 'JavaScript'],
    platforms: ['Windows', 'Linux'],
    role: 'Sole engineer',
    started: 'October 2026',
    currentVersion: 'v0.2.0',
    nextMilestone: 'macOS is not targeted yet: keep-on-top over full-screen apps has not been tested there.',
    notes: 'First release 29 Oct 2026, introduced alongside Kanvaz v9.8.3 as the smaller companion app. v0.2.0 (10 Nov 2026) added a Palette of the main colors in your pictures (click a swatch to copy its hex code), composition Guides (rule of thirds, center cross, golden ratio), Export of the whole board as one PNG, lighter text and borders, and tighter security: only its own window can send commands to the main process, files must really be images by their contents, a stricter content security policy, and DevTools off in the installed app.',
  },
  {
    slug: 'outlinedesk',
    name: 'Outlinedesk',
    tagline: 'Plan the whole production. See what slips, and why.',
    description:
      'Offline production planner for animation, VFX and game studios. You lay out sequences, shots and tasks and say which work depends on which, and it works out dates, progress, the critical path and risks. It has graph, table, board and timeline views, a status grid with one row per shot, a working calendar with holiday packs, baselines, custom columns and formulas, Excel and CSV import and export, and local automation rules. A project is one file on your own computer or shared drive, shared through a folder, with no account and no telemetry. A Blender add-on exists. Windows and Linux; the source is private.',
    status: { kind: 'testing', label: 'Release Candidate · v1.6.0' },
    category: 'app',
    tags: ['Windows', 'Linux', 'Planning'],
    metaTags: ['Windows', 'Linux', 'Paid'],
    media: { src: '/assets/outlinedesk/outlinedesk-graph.webp', alt: 'Outlinedesk graph view in the dark theme.', kind: 'screenshot', ratio: '1400 / 876' },
    featured: false,
    order: 17,
    href: 'https://p4inz-code.github.io/outlinedesk/',
    isExternal: true,
    links: [
      { label: 'Downloads and guides', href: 'https://github.com/p4inz-code/outlinedesk', external: true },
      { label: 'Website', href: 'https://p4inz-code.github.io/outlinedesk/', external: true },
    ],
    license: 'Proprietary',
    platforms: ['Windows', 'Linux'],
    role: 'Sole engineer',
    started: '2026',
    currentVersion: 'v1.6.0',
    comingSoon: 'Full release coming soon.',
    pricing: 'Paid, with a free 27-day trial of every feature. Prices are in Indian rupees, from its README: Solo is 149 a month or 1,599 a year, Team (up to 8 seats) is 1,999 a month or 21,999 a year, and Student is 299 in the launch year. The other plans are in the repository README.',
    nextMilestone: 'The 1.6.0 release candidate is for outside testers, so expect rough edges. Team changes arrive when files sync rather than live, roles are by convention, there is no Mac version and the installers are not code-signed yet.',
    notes: 'The public repository hosts downloads, guides and release notes only; the source is private.',
  },
  {
    slug: 'painfree-vault',
    name: 'Painfree Vault',
    tagline: 'A private, offline vault for Android.',
    description:
      'A private, offline-first personal security vault for Android, made by P4inz Interactive Labs. It is in early development and has no public release yet.',
    status: { kind: 'comingSoon', label: 'Coming Soon · In development' },
    category: 'app',
    tags: ['Android', 'Offline'],
    metaTags: ['Android', 'Proprietary'],
    featured: false,
    order: 18,
    href: '/work',
    isExternal: false,
    links: [],
    license: 'Proprietary',
    platforms: ['Android'],
    role: 'Sole engineer',
    started: 'October 2026',
    comingSoon: 'Coming soon. It is in early development with no release date yet.',
    nextMilestone: 'The security foundation (crypto core, encrypted storage and history, authentication) is built and tested. The interface is next.',
  },
  {
    slug: 'ropework',
    name: 'Ropework',
    tagline: 'A calm desktop client for Perforce Helix Core.',
    description:
      'A desktop client for Perforce Helix Core. It shows what will happen before it happens, undoes what it did, and keeps your files and server details on your network. It is a private beta. Ropework is an independent product and is not affiliated with Perforce Software. The public repository holds the website, downloads and release notes; the application source is private.',
    status: { kind: 'beta', label: 'Private Beta' },
    category: 'app',
    tags: ['Windows', 'Perforce'],
    metaTags: ['Windows', 'Proprietary', 'Beta'],
    featured: false,
    order: 19,
    href: 'https://p4inz-code.github.io/ropework/',
    isExternal: true,
    links: [
      { label: 'Website', href: 'https://p4inz-code.github.io/ropework/', external: true },
      { label: 'Downloads and release notes', href: 'https://github.com/p4inz-code/ropework', external: true },
    ],
    license: 'Proprietary',
    platforms: ['Windows'],
    role: 'Sole engineer',
    started: 'November 2026',
    nextMilestone: 'Windows 11 first, Ubuntu 24.04 next. You can download the beta and request a beta key on the website.',
  },
];

// Removed from the site (kept here as a record of why, not as dead weight
// in the array):
//
// - Docflow: discontinued. Won't be restarted.
// - P4inz (Discord Bot, github.com/p4inz-code/p4inz): not dead, postponed.
//   The work itself is done; it's on hold purely because there's no hosting
//   budget for it right now. Expected to resume being worked on/relisted
//   sometime next year (2027).

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured).sort((a, b) => a.order - b.order);
export const SUPPORTING_PROJECTS = PROJECTS.filter((p) => !p.featured).sort((a, b) => a.order - b.order);
export const CASE_STUDY_PROJECTS = PROJECTS.filter((p) => !p.isExternal);

/** Products only: client and event websites are listed in /work but are not counted as products. */
export const PRODUCT_COUNT = PROJECTS.filter((p) => !p.tags.includes('Client work') && !p.tags.includes('Event site')).length;
