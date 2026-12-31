/**
 * Site-level metadata. The person, the studio, contact channels,
 * services offered. Single source of truth so nothing drifts.
 */

export const SITE = {
  title: 'Atharva Patil',
  role: 'Software engineer, founder of P4inz Interactive Labs',
  tagline: 'Software during the day, 3D and VFX on the side',
  // Meta description, includes "p4inz" (the actual search handle) once,
  // naturally, not stuffed. Homepage <title> stays clean/short on purpose;
  // this is the room to state the alias.
  description:
    'Atharva Patil (p4inz), founder of P4inz Interactive Labs. Maker of Kanvaz, the free reference board for artists, plus Outlinedesk, BeamDrop and Kinoz.',
  location: 'Navi Mumbai, India',
  // Named since Sept 2026.
  studio: 'P4inz Interactive Labs',
  studioFounded: '2026',
  currentVersion: 'v6.11.0',
  domain: 'atharvapatil.tech',
  // Sitewide meta-keywords fallback, covers name/handle variants people
  // actually type (including the retired "painz" spelling and the
  // handles, since people may still search them) so search
  // engines have a baseline signal on every page even without a
  // per-page override. Individual pages pass a more specific list via
  // BaseLayout's `keywords` prop.
  keywords:
    'Atharva Patil, p4inz, P4INZ, painz, P4inz Interactive Labs, software engineer, web developer, app developer, CLI developer, game developer, 3D artist, VFX artist',
} as const;

export const CONTACT = {
  email: 'atharva.patil.cg@gmail.com',
  github: 'https://github.com/p4inz-code',
  githubHandle: 'github.com/p4inz-code',
  // the 3D work: renders, lighting and animation (the owner's official account, confirmed 2026-12-30)
  artstation: 'https://www.artstation.com/atharva_patil_cg',
  artstationHandle: 'artstation.com/atharva_patil_cg',
  linkedin: 'https://www.linkedin.com/in/p4inz',
  linkedinHandle: 'linkedin.com/in/p4inz',
  instagram: 'https://instagram.com/p4inzinteractivelabs',
  discord: 'p4inz',
  discordInvite: 'https://discord.gg/8UKt8s5FbW',
  buyMeACoffee: 'https://buymeacoffee.com/p4inz',
  donatePage: 'https://p4inz-code.github.io/donate/',
  feedbackForm: 'https://docs.google.com/forms/d/e/1FAIpQLScInFBDk9QQnzrRgV1KXtYG0QgQFQcUj_WAlJuZMEn1B95UXw/viewform',
} as const;

export interface Service {
  slug: string;
  name: string;
  short: string;
  bullets: string[];
  cta?: { label: string; href: string };
}

export const SERVICES: Service[] = [
  {
    slug: 'product',
    name: 'Product & Web Development',
    short:
      'Full-stack builds for products and marketing sites, from the first line of code to a deployed system you can maintain.',
    bullets: [
      'Marketing & portfolio sites',
      'Product dashboards & internal tools',
      'Astro, Next.js and TypeScript builds',
    ],
    cta: { label: 'See it in Kanvaz →', href: '/kanvaz' },
  },
  {
    slug: 'ui-ux',
    name: 'UI, UX & Product Design',
    short:
      'Interfaces designed for clarity first, from wireframes to high-fidelity screens and design systems that are ready for production.',
    bullets: ['Product & marketing interfaces', 'Design systems + tokens', 'User flows and prototypes'],
    cta: { label: 'See it in Painz Browser →', href: '/painz-browser' },
  },
  {
    slug: 'brand',
    name: 'Branding & Visual Identity',
    short: 'Logo systems, color and type direction, and a visual identity people can recognize quickly.',
    bullets: ['Logo systems', 'Color + typographic direction', 'Brand books and guidelines'],
    cta: { label: 'See it in Mission OS →', href: '/mission-os' },
  },
  {
    slug: '3d-vfx',
    name: '3D & VFX & Visualization',
    short: 'Renders, lighting studies and motion work for product launches, brand visuals or standalone pieces.',
    bullets: ['Product renders', 'Lighting studies', 'Motion + camera work'],
    cta: { label: 'See the 3D & VFX page →', href: '/3d' },
  },
];

/**
 * The services-page FAQ, written by the owner. Single source: the page
 * renders it as FAQPage schema, and the chat answers from it verbatim.
 */
export const SERVICE_FAQ = [
  {
    q: 'Do you sign NDAs?',
    a: "Yes, for real client work. Not for portfolio reviews or evaluation calls: those aren't confidential.",
  },
  {
    q: 'Do you subcontract?',
    a: "No. Everything I ship is me. If a project needs specialists I can't cover (native mobile, specific 3D shots), I recommend, not resell.",
  },
  {
    q: 'Who owns the code?',
    a: 'You do, on delivery. I keep the right to reference the work in this portfolio unless you specifically ask me not to.',
  },
  {
    q: 'What if something breaks after launch?',
    a: '30 days of free bug-fixes on any build I ship. Beyond that, small retainer or per-fix.',
  },
  {
    q: 'Are you available right now?',
    a: "Selective: taking one or two new projects at a time. If timing is tight, ask; I'll be honest about whether I can hit it.",
  },
] as const;

/** Billing model as stated on the services page. */
export const BILLING = {
  model: 'Fixed price for short-loop work. Weekly for longer builds. Never per-hour.',
  reply: 'First response inside 24-48h.',
} as const;

/**
 * Everything he lists as skills, grouped. Sources: the resume's Technical
 * Skills block, the 3D & VFX page's software list, and the stacks in
 * projects.ts (a test makes sure no project technology is missing here).
 * `aka` are extra words a visitor might type (normalized: "c#" -> csharp,
 * "c++" -> cpp, ".net" -> dotnet); `keys` find the projects that use it.
 */
export interface Skill {
  name: string;
  aka: string[];
  keys: string[];
  note?: string;
}
export interface SkillGroup {
  group: string;
  items: Skill[];
}
export const SKILLS: SkillGroup[] = [
  {
    group: 'Languages',
    items: [
      { name: 'C#', aka: ['csharp', 'c sharp'], keys: ['c#'] },
      { name: 'Rust', aka: [], keys: ['rust'] },
      { name: 'TypeScript', aka: ['ts'], keys: ['typescript'] },
      { name: 'JavaScript', aka: ['js', 'javascript', 'vanilla js'], keys: ['vanilla js', 'javascript'] },
      { name: 'C and C++', aka: ['cpp', 'c plus plus'], keys: ['c++'] },
      { name: 'Lua and Luau', aka: ['lua', 'luau'], keys: ['luau'] },
      { name: 'GDScript', aka: ['gdscript'], keys: ['gdscript'] },
      { name: 'Python', aka: ['python'], keys: ['python'], note: 'only as the launcher in Project Ascent' },
    ],
  },
  {
    group: 'Frameworks and runtimes',
    items: [
      { name: '.NET 8', aka: ['dotnet', 'net 8'], keys: ['.net'] },
      { name: 'WPF', aka: ['wpf'], keys: ['wpf'] },
      { name: 'Avalonia', aka: ['avalonia'], keys: ['avalonia'] },
      { name: 'Node.js', aka: ['nodejs', 'node'], keys: ['node.js'] },
      { name: 'Electron', aka: ['electron'], keys: ['electron'] },
      { name: 'Tauri', aka: ['tauri'], keys: ['tauri'] },
      { name: 'React', aka: ['react', 'reactjs'], keys: ['react'] },
      { name: 'Astro', aka: ['astro'], keys: [], note: 'used for this site' },
      { name: 'Qt and QML', aka: ['qt', 'qml'], keys: [] },
      { name: 'Godot 4', aka: ['godot'], keys: ['godot'] },
    ],
  },
  {
    group: 'Systems and security',
    items: [
      { name: 'Debian Linux', aka: ['debian', 'linux'], keys: ['debian'] },
      { name: 'KDE Plasma', aka: ['kde', 'plasma'], keys: ['kde plasma'] },
      { name: 'Calamares', aka: ['calamares'], keys: ['calamares'] },
      { name: 'AES-256-GCM', aka: ['aes', 'aes 256', 'aes256'], keys: ['aes-256-gcm'] },
      { name: 'Argon2id', aka: ['argon2', 'argon2id'], keys: ['argon2id'] },
      { name: 'Windows Hello', aka: ['windows hello'], keys: [] },
      { name: 'LUKS2', aka: ['luks', 'luks2'], keys: [] },
      { name: 'TPM', aka: ['tpm'], keys: [] },
      { name: 'Secure Boot', aka: ['secure boot', 'secureboot'], keys: [] },
    ],
  },
  {
    group: 'Data and tooling',
    items: [
      { name: 'SQLite', aka: ['sqlite'], keys: ['sqlite'] },
      { name: 'Git and GitHub Actions', aka: ['git', 'github actions', 'ci', 'cicd'], keys: ['github actions'] },
      { name: 'VS Code', aka: ['vscode', 'vs code', 'visual studio code'], keys: [] },
      { name: 'FFmpeg', aka: ['ffmpeg'], keys: [] },
      { name: 'Cloudflare Pages', aka: ['cloudflare', 'cloudflare pages'], keys: [] },
      { name: 'Handlebars', aka: ['handlebars'], keys: ['handlebars'] },
      { name: 'Firebase Hosting', aka: ['firebase'], keys: ['firebase'] },
    ],
  },
  {
    group: '3D and VFX',
    items: [
      { name: 'Maya', aka: ['maya'], keys: [] },
      { name: 'ZBrush', aka: ['zbrush'], keys: [] },
      { name: 'Substance 3D', aka: ['substance', 'substance painter', 'substance designer'], keys: [] },
      { name: 'Premiere Pro', aka: ['premiere', 'premiere pro'], keys: [] },
      { name: 'After Effects', aka: ['after effects', 'aftereffects'], keys: [] },
      { name: 'Photoshop', aka: ['photoshop'], keys: [] },
      { name: 'Lightroom', aka: ['lightroom'], keys: [] },
      { name: 'Blender', aka: ['blender'], keys: [], note: 'a backup tool, at a basic level' },
    ],
  },
];

/** Popular technologies that are NOT on his list, so "does he know X?" gets an honest answer. */
export const NOT_LISTED_TECH = [
  'java',
  'php',
  'swift',
  'kotlin',
  'golang',
  'ruby',
  'scala',
  'perl',
  'dart',
  'flutter',
  'react native',
  'angular',
  'vue',
  'svelte',
  'nextjs',
  'django',
  'flask',
  'spring',
  'laravel',
  'docker',
  'kubernetes',
  'aws',
  'azure',
  'mongodb',
  'postgres',
  'postgresql',
  'mysql',
  'redis',
  'graphql',
  'unity',
  'unreal',
  'figma',
  'houdini',
  'nuke',
  'davinci resolve',
  'cinema 4d',
  'c4d',
] as const;

/** From the resume's Education block. */
export const EDUCATION = {
  degree: 'B.Sc. Animation (VFX and 3D)',
  school: 'D. Y. Patil University, Nerul, Navi Mumbai',
  years: '2025 to 2028',
  status: 'second year in progress',
} as const;

export interface NavLink {
  label: string;
  href: string;
  cta?: boolean;
}

export const NAV: NavLink[] = [
  { label: 'Work', href: '/work' },
  { label: '3D & VFX', href: '/3d' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Resume', href: '/resume' },
  { label: 'Get in touch', href: '/contact', cta: true },
];
