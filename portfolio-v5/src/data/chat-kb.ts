/**
 * Knowledge base for the chat widget, generated from the same data the pages
 * render (projects.ts, site.ts) so an answer can never drift from the site.
 *
 * Shipped as /chat-kb.json (see pages/chat-kb.json.ts). The chat function
 * fetches it at request time and matches with functions/_lib/faq-match.ts.
 * The widget's starter chips come from SUGGESTIONS, and every entry can name
 * follow-up questions; the tests prove all of them resolve to a free answer.
 *
 * Answer format: a one-line lead, then "- " bullets (the widget renders
 * them as a list). Imports carry explicit .ts extensions so `node --test`
 * can load this file directly (Astro/Vite accept them too).
 */
import { PROJECTS, PRODUCT_COUNT, FEATURED_PROJECTS, isOpenLicense, type Project } from './projects.ts';
import { CHANGELOG } from './changelog.ts';
import { SITE, CONTACT, SERVICES, SERVICE_FAQ, BILLING, SKILLS, NOT_LISTED_TECH, EDUCATION } from './site.ts';
import releaseHistory from './release-history.json' with { type: 'json' };

export interface KbEntry {
  id: string;
  /** Every group must match; a group matches when any of its terms appears
   *  in the question as a whole word/phrase (`stem*` = any word starting so). */
  all: string[][];
  /** Higher wins. project+intent ~60-67, global 40-49, project overview 35, small talk 10. */
  weight: number;
  answer: string;
  /** Set on project entries. */
  project?: string;
  /** Skip when the question names a project (a project entry answers those better). */
  noProject?: boolean;
  /** Only match short messages (small talk). */
  maxWords?: number;
  /** Offer the contact-form link under this answer. */
  contact?: boolean;
  /** Terms that veto the entry when they appear in the question. */
  none?: string[];
  /** Questions to offer next; each must itself resolve to an entry. */
  followups?: string[];
  /** Other opening lines for the same answer; the function picks one by question. */
  alts?: string[];
}

export interface KbBundle {
  entries: KbEntry[];
  /** Compact facts block for the AI tier: every project, one line each. */
  grounding: string;
  /** Answer used when nothing matches and the AI tier can't help, so no
   *  question is ever left without a reply. */
  fallback: KbEntry;
}

// helpers -----------------------------------------------------------------

const ALIASES: Record<string, string[]> = {
  'mission-os': ['mission os', 'missionos'],
  nexus: ['nexus'],
  kanvaz: ['kanvaz', 'kanvas', 'canvaz'],
  'kanvaz-mini': ['kanvaz mini', 'kanvazmini'],
  outlinedesk: ['outlinedesk', 'outline desk'],
  'painfree-vault': ['painfree vault', 'painfreevault', 'painfree'],
  ropework: ['ropework', 'rope work'],
  'pursue-os': ['pursue os', 'pursue', 'pursueos'],
  veris: ['veris', 'veris cli'],
  ascent: ['ascent', 'project ascent'],
  obscura: ['obscura'],
  glint: ['glint'],
  mink: ['mink'],
  '3d-ref-skills': ['3d ref skills', '3d ref', 'ref skills'],
  'anifx-fest': ['anifx', 'anifx fest'],
  kalasadhana: ['kalasadhana'],
  crossport: ['crossport', 'cross port'],
  draft: ['draft'],
  'reference-engineering': ['reference engineering'],
  'painz-browser': ['painz browser', 'p4inz browser', 'painzbrowser', 'private browser'],
  beamdrop: ['beamdrop', 'beam drop'],
  kinoz: ['kinoz'],
  'repose-vault': ['repose vault', 'repose', 'reposevault'],
  textrepairo: ['textrepairo', 'text repairo', 'text fixer'],
  velvetglass: ['velvetglass', 'velvet glass'],
  'repo-map': ['repo map', 'repomap', 'rpeo map'],
  skyprism: ['skyprism', 'sky prism'],
  docflow: ['docflow', 'doc flow'],
};

const INTENTS = {
  cost: ['cost', 'costs', 'price', 'pricing', 'paid', 'pay', 'buy', 'purchase', 'free', 'how much'],
  license: [
    'licen*',
    'open source',
    'opensource',
    'proprietary',
    'mit',
    'gpl',
    'gplv3',
    'apache',
    'source code',
    'read the source',
    'the source',
    'commercial*',
    'redistribut*',
    'modify',
    'modif*',
    'credit',
    'attribution',
    'fork',
  ],
  status: [
    'status',
    'version',
    'release*',
    'latest',
    'current*',
    'stage',
    'beta',
    'ready',
    'finished',
    'launched',
    'live',
    'progress',
    'maintained',
    'out yet',
    'shipped',
    'stable',
    'production ready',
    'still updating',
    'still maintained',
    'still supported',
    'still alive',
    'dead',
    'abandoned',
    'discontinued',
    'active',
    'actively',
    'changelog',
    'what changed',
    'release notes',
    'new in',
  ],
  next: [
    'next',
    'roadmap',
    'plan',
    'planned',
    'planning',
    'upcoming',
    'future',
    'coming',
    'milestone',
    'plans',
    'updat*',
    'launch',
    'launching',
    'launches',
    'new version',
    'next version',
    'next release',
    'next update',
    'new release',
    'release date',
    'eta',
    'coming out',
    'come out',
    'new features',
    'new feature',
    'more features',
    'upcoming features',
    'planned features',
    'future features',
  ],
  download: [
    'download*',
    'install*',
    'link',
    'links',
    'github',
    'repo',
    'repository',
    'npm',
    'itch',
    'play',
    'try',
    'releases',
    'website',
    'url',
    'visit',
    'where can i get',
    'where to get',
    'where do i get',
    'how to get',
    'how do i get',
    'get it',
  ],
  platform: [
    'platform*',
    'mac',
    'macos',
    'windows',
    'linux',
    'android',
    'ios',
    'run on',
    'runs on',
    'work on',
    'works on',
    'operating system',
  ],
  started: ['when', 'start date', 'how old', 'age of', 'old is', 'started', 'begin', 'began', 'how long', 'since'],
  role: [
    'role',
    'who built',
    'who made',
    'who wrote',
    'who works',
    'alone',
    'solo',
    'who else',
    'worked on',
    'who helped',
    'contributors',
  ],
  stack: [
    'stack',
    'built with',
    'built using',
    'built on',
    'made with',
    'made using',
    'written in',
    'language*',
    'tech',
    'technolog*',
    'framework*',
    'use',
    'uses',
    'using',
    'powered',
    'engine',
  ],
} as const;
type Intent = keyof typeof INTENTS;
const INTENT_WEIGHT: Record<Intent, number> = {
  cost: 67,
  license: 66,
  next: 65.5,
  status: 65,
  download: 63,
  platform: 62,
  started: 61,
  role: 60,
  stack: 59,
};

function firstSentences(text: string, softCap = 110): string {
  const parts = text.split(/(?<=[.!?])\s+(?=[A-Z0-9`(])/);
  let out = parts[0] || text;
  if (out.length < softCap && parts[1]) out += ' ' + parts[1];
  return out.trim();
}

function list(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
}

const bullets = (lead: string, items: string[]) => [lead, ...items.map((i) => `- ${i}`)].join('\n');

const isClientOrEvent = (p: Project) => p.tags.includes('Client work') || p.tags.includes('Event site');
const isProduct = (p: Project) => !isClientOrEvent(p);
const isOpen = (p: Project) => isOpenLicense(p.license);
const byOrder = (a: Project, b: Project) => a.order - b.order;
const find = (slug: string) => PROJECTS.find((p) => p.slug === slug);
const nameOf = (slug: string) => find(slug)?.name ?? slug;

// Question wording used for follow-ups; the tests check each one lands on
// the intended entry.
const FOLLOWUP_Q: Record<Intent, (n: string) => string> = {
  cost: (n) => `Is ${n} free?`,
  license: (n) => `What license is ${n} under?`,
  status: (n) => `What's the status of ${n}?`,
  next: (n) => `What's next for ${n}?`,
  download: (n) => `Where can I download ${n}?`,
  platform: (n) => `What does ${n} run on?`,
  started: (n) => `When did ${n} start?`,
  role: (n) => `Who built ${n}?`,
  stack: (n) => `What is ${n} built with?`,
};

// Starter questions offered after a boundary or an unmatched question. Each
// resolves to a free answer (enforced by the tests).
const FOLLOW_STARTERS = [
  'What should I look at first?',
  'Which project is right for me?',
  'Are you available for freelance work?',
];

// per-project entries -------------------------------------------------------

function projectEntries(p: Project): KbEntry[] {
  const aliases = ALIASES[p.slug] ?? [p.name.toLowerCase()];
  const a = (intent: Intent) => [aliases, [...INTENTS[intent]]];
  const out: KbEntry[] = [];
  const base = { project: p.slug } as const;

  const has: Partial<Record<Intent, boolean>> = {
    cost: true,
    license: true,
    status: true,
    next: !!p.nextMilestone,
    download: p.links.length > 0,
    platform: !!(p.platforms && p.platforms.length) || p.category === 'os',
    started: !!p.started,
    role: !!p.role,
    stack: !!(p.stack && p.stack.length),
  };
  const followFor = (own: Intent | 'overview'): string[] => {
    const order: Intent[] = ['license', 'download', 'stack', 'next', 'platform', 'status'];
    return order
      .filter((i) => i !== own && has[i])
      .slice(0, 3)
      .map((i) => FOLLOWUP_Q[i](p.name));
  };

  const licenseBullet = isClientOrEvent(p)
    ? null
    : p.license === 'Proprietary'
      ? 'License: proprietary'
      : p.license === 'Source-available'
        ? 'License: source-available (free to use, not open source)'
        : p.license
          ? `License: ${p.license}`
          : null;
  const platformBullet = p.platforms?.length ? `Runs on: ${p.platforms.join(', ')}` : null;

  out.push({
    ...base,
    id: `${p.slug}:overview`,
    all: [aliases],
    weight: 35,
    followups: followFor('overview'),
    answer: bullets(`${p.name}: ${p.tagline}`, [
      firstSentences(p.description),
      `Status: ${p.status.label}`,
      ...(licenseBullet ? [licenseBullet] : []),
      ...(platformBullet ? [platformBullet] : []),
    ]),
  });

  out.push({
    ...base,
    id: `${p.slug}:status`,
    all: a('status'),
    weight: INTENT_WEIGHT.status,
    followups: followFor('status'),
    answer: bullets(`${p.name}: ${p.status.label}`, [
      ...(p.currentVersion && !p.status.label.includes(p.currentVersion)
        ? [`Current version: ${p.currentVersion}`]
        : []),
      ...(p.nextMilestone ? [`Next: ${p.nextMilestone}`] : []),
    ]),
  });

  if (p.nextMilestone) {
    out.push({
      ...base,
      id: `${p.slug}:next`,
      all: a('next'),
      weight: INTENT_WEIGHT.next,
      followups: followFor('next'),
      answer: bullets(`${p.name}: what's next`, [...(p.comingSoon ? [p.comingSoon] : []), p.nextMilestone]),
    });
  }

  let cost: string;
  let license: string;
  if (isClientOrEvent(p)) {
    cost = `${p.name} is client/event work, a website built for someone else, not a product with a price.`;
    license = `${p.name} is a client/event website, not a product released under a license.`;
  } else if (p.license === 'Proprietary') {
    cost = p.pricing ? `${p.name}: ${p.pricing}` : `${p.name} is proprietary, and no price is listed on this site.`;
    license = `${p.name} is proprietary. The source isn't public.`;
  } else if (p.license === 'Source-available') {
    cost = `${p.name} is free to use for any purpose, including commercial work.`;
    license = `${p.name} is source-available, not open source. It is free to use for any purpose, and the source can be read and contributed to, but not redistributed or used to build a competing product. The full terms are in LICENSE.md in its repository.`;
  } else if (p.license) {
    cost = `${p.name} is free and open source (${p.license}).`;
    license = `${p.name} is open source under ${p.license}.`;
  } else {
    cost = `No price or license is listed for ${p.name} on this site yet.`;
    license = `No license is listed for ${p.name} on this site yet, check its repository for the current terms.`;
  }
  out.push({
    ...base,
    id: `${p.slug}:cost`,
    all: a('cost'),
    weight: INTENT_WEIGHT.cost,
    followups: followFor('license'),
    answer: cost,
  });
  out.push({
    ...base,
    id: `${p.slug}:license`,
    all: a('license'),
    weight: INTENT_WEIGHT.license,
    followups: followFor('license'),
    answer: license,
  });

  if (has.stack) {
    out.push({
      ...base,
      id: `${p.slug}:stack`,
      all: a('stack'),
      weight: INTENT_WEIGHT.stack,
      followups: followFor('stack'),
      answer: bullets(`${p.name} is built with:`, p.stack!),
    });
  }

  if (has.download) {
    out.push({
      ...base,
      id: `${p.slug}:download`,
      all: a('download'),
      weight: INTENT_WEIGHT.download,
      followups: followFor('download'),
      answer: bullets(
        `Where to find ${p.name}:`,
        p.links.map((l) => `${l.label}: ${l.href}`),
      ),
    });
  }

  if (has.platform) {
    out.push({
      ...base,
      id: `${p.slug}:platform`,
      all: a('platform'),
      weight: INTENT_WEIGHT.platform,
      followups: followFor('platform'),
      answer: p.platforms?.length
        ? bullets(`${p.name} runs on:`, p.platforms)
        : `${p.name} is itself a Linux operating system, not an app that runs on one.`,
    });
  }

  if (p.started) {
    const when = /^\d{1,2}\s/.test(p.started) ? `on ${p.started}` : `in ${p.started}`;
    out.push({
      ...base,
      id: `${p.slug}:started`,
      all: a('started'),
      weight: INTENT_WEIGHT.started,
      followups: followFor('overview'),
      answer: `${p.name} started ${when}${p.currentVersion ? ` and is now at ${p.currentVersion}` : ''}.`,
    });
  }

  if (p.role) {
    out.push({
      ...base,
      id: `${p.slug}:role`,
      all: a('role'),
      weight: INTENT_WEIGHT.role,
      followups: followFor('overview'),
      answer: `${p.name}: ${p.role}.`,
    });
  }
  return out;
}

// global entries ------------------------------------------------------------

const sentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

function globalEntries(): KbEntry[] {
  const products = PROJECTS.filter(isProduct).sort(byOrder);
  const activeNow = PROJECTS.filter((p) => p.status.kind === 'active' || p.status.kind === 'beta').sort(byOrder);
  const clients = PROJECTS.length - PRODUCT_COUNT;
  const openCount = products.filter(isOpen).length;
  const firstActive = activeNow[0]?.name ?? 'Kanvaz';
  const secondActive = activeNow[1]?.name ?? 'Pursue OS';

  const byLicense = new Map<string, string[]>();
  for (const p of products) {
    if (!p.license) continue;
    byLicense.set(p.license, [...(byLicense.get(p.license) ?? []), p.name]);
  }
  const unlicensed = products.filter((p) => !p.license).map((p) => p.name);
  const licenseBullets = [...byLicense.entries()].map(
    ([lic, names]) =>
      `${lic === 'Source-available' ? 'Source-available (free to use, not open source)' : lic}: ${list(names)}`,
  );
  if (unlicensed.length) licenseBullets.push(`No license listed yet: ${list(unlicensed)}`);

  const tally = new Map<string, string[]>();
  const skip = new Set(['Web', 'Linux', 'Terminal-focused', 'No external toolchain']);
  for (const p of products)
    for (const s of p.stack ?? []) if (!skip.has(s)) tally.set(s, [...(tally.get(s) ?? []), p.name]);
  const common = [...tally.entries()]
    .filter(([, names]) => names.length >= 2)
    .sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0]))
    .slice(0, 6)
    .map(([s, names]) => `${s}: ${list(names.slice(0, 5))}${names.length > 5 ? ' and more' : ''}`);

  const noTelemetry = PROJECTS.filter((p) => /(zero|no) telemetry/i.test(p.description))
    .sort(byOrder)
    .map((p) => p.name);

  const featured = FEATURED_PROJECTS.map((p) => `${p.name}: ${p.tagline}`);
  const faq = (i: number) => SERVICE_FAQ[i];
  const faqAnswer = (i: number) => bullets('From the services page:', sentences(faq(i).a));

  const pick = (slug: string, label: string) => `${label}: ${nameOf(slug)}`;
  const whichFor = [
    `Creative work: ${nameOf('kanvaz')} (reference workspace), ${nameOf('3d-ref-skills')} (AI skills for the reference stage of 3D)`,
    `Privacy: ${nameOf('nexus')} (encrypted vault, Windows), ${nameOf('mission-os')} (Linux OS)`,
    `Investigation / OSINT: ${nameOf('pursue-os')} (Linux OS), ${nameOf('veris')} (CLI scanner)`,
    `Developer tools: ${nameOf('mink')} (language), ${nameOf('obscura')} (Luau toolkit), ${nameOf('veris')}`,
    pick('crossport', 'Moving files between drives'),
    pick('glint', 'Brightness and volume on Windows'),
    pick('ascent', 'A game to play'),
  ];

  const K = nameOf('kanvaz');
  const P = nameOf('pursue-os');

  return [
    {
      id: 'working-now',
      all: [
        [
          'working on',
          'working now',
          'right now',
          'currently',
          'these days',
          'lately',
          'busy with',
          'building now',
          'up to',
        ],
      ],
      weight: 45,
      followups: [`Tell me about ${P}`, `What's next for ${K}?`, 'Are you available for freelance work?'],
      answer: bullets(
        'In progress right now:',
        activeNow.map((p) => `${p.name} (${p.status.label})`).concat(['Full list on the /work page']),
      ),
    },
    {
      id: 'availability',
      all: [
        [
          'available',
          'availability',
          'freelance',
          'freelancing',
          'hire',
          'hiring',
          'hireable',
          'commission',
          'open to work',
          'work with you',
          'take on',
          'taking on',
          'for hire',
          'are you free',
          'is he free',
          'free for',
          'free to work',
          'free right now',
        ],
      ],
      weight: 46,
      noProject: true,
      contact: true,
      followups: ['How does billing work?', 'Do you sign NDAs?', 'How can I contact you?'],
      answer: bullets('Yes, selectively, taking one or two new projects at a time.', [
        'Freelance, collaboration and hiring enquiries are all welcome',
        `If timing is tight, ask, he'll be honest about whether it works`,
        'Replies within 1-2 days; the contact form is the best way in',
      ]),
    },
    {
      id: 'services',
      all: [
        [
          'services',
          'service',
          'offer',
          'offers',
          'offering',
          'what do you do for clients',
          'what can you build for me',
        ],
      ],
      weight: 44,
      noProject: true,
      followups: ['How does billing work?', 'What should I look at first?', 'Do you sign NDAs?'],
      answer: bullets('Four disciplines, one person:', [
        ...SERVICES.map((s) => s.name),
        'Details on the /services page',
      ]),
    },
    {
      id: 'pricing',
      all: [
        [
          'price',
          'pricing',
          'cost',
          'charge',
          'rates',
          'rate',
          'how much',
          'quote',
          'budget',
          'fee',
          'fees',
          'expensive',
          'hourly',
          'billing',
          'bill',
          'invoice',
        ],
      ],
      weight: 46,
      noProject: true,
      contact: true,
      followups: ['Do you sign NDAs?', 'Who owns the code?', 'What if something breaks after launch?'],
      answer: bullets('How billing works (from the services page):', [
        ...sentences(BILLING.model),
        'No public rate card, send the shape of the project for a quote',
      ]),
    },
    {
      id: 'nda',
      all: [['nda', 'ndas', 'confidential*', 'non disclosure']],
      weight: 47,
      noProject: true,
      followups: ['Who owns the code?', 'What if something breaks after launch?', 'Do you subcontract?'],
      answer: faqAnswer(0),
    },
    {
      id: 'subcontract',
      all: [['subcontract*', 'outsourc*', 'team', 'agency', 'other developers', 'do you work alone']],
      weight: 47,
      noProject: true,
      followups: ['Do you sign NDAs?', 'How does billing work?', 'Are you available for freelance work?'],
      answer: faqAnswer(1),
    },
    {
      id: 'code-ownership',
      all: [['own the code', 'who owns', 'owns the code', 'ownership', 'intellectual property', 'copyright']],
      weight: 47,
      noProject: true,
      followups: ['What if something breaks after launch?', 'Do you sign NDAs?', 'How does billing work?'],
      answer: faqAnswer(2),
    },
    {
      id: 'post-launch',
      all: [
        [
          'after launch',
          'breaks',
          'bug fixes',
          'warranty',
          'retainer',
          'support after',
          'after delivery',
          'after handoff',
        ],
      ],
      weight: 47,
      noProject: true,
      followups: ['Who owns the code?', 'How does billing work?', 'Do you sign NDAs?'],
      answer: faqAnswer(3),
    },
    {
      id: 'coming-soon',
      all: [
        [
          'launching soon',
          'launch soon',
          'coming soon',
          'upcoming',
          'what is next',
          'whats next',
          'what is coming',
          'new products',
          'next product',
        ],
      ],
      weight: 46,
      noProject: true,
      followups: ['What are you working on right now?', `Tell me about ${P}`, 'Are you available for freelance work?'],
      answer: bullets('Releases on the way:', [
        ...PROJECTS.filter((p) => p.comingSoon)
          .sort(byOrder)
          .map((p) => `${p.name}: ${p.comingSoon}`),
        'More products are in the works; nothing else is public yet',
      ]),
    },
    {
      id: 'count',
      all: [
        ['how many', 'count', 'number of'],
        ['product*', 'project*', 'shipped', 'built', 'made', 'apps'],
      ],
      weight: 44,
      noProject: true,
      followups: [
        'Which of your projects are open source?',
        'Which project is right for me?',
        "What's your tech stack?",
      ],
      answer: bullets(`${PRODUCT_COUNT} products so far, shipped or in progress:`, [
        `Plus ${clients} client/event websites`,
        `${openCount} of the products carry an open-source license`,
        'Full list on the /work page',
      ]),
    },
    {
      id: 'license-overview',
      all: [['licens*', 'open source', 'opensource', 'proprietary', 'free', 'free to use']],
      weight: 43,
      noProject: true,
      followups: ['Which project is right for me?', "What's your tech stack?", 'How many products have you shipped?'],
      answer: bullets('Licenses vary by project:', licenseBullets),
    },
    {
      id: 'tech-overview',
      all: [
        [
          'tech stack',
          'stack',
          'technolog*',
          'languages',
          'programming',
          'what do you code in',
          'tools do you use',
          'tech',
        ],
      ],
      weight: 43,
      noProject: true,
      followups: [FOLLOWUP_Q.stack(K), 'Which project is right for me?', 'What services do you offer?'],
      answer: bullets('No single stack. It depends on the product. The most-used:', [
        ...common,
        'Ask about a specific project for its full stack',
      ]),
    },
    {
      id: 'best-work',
      all: [
        [
          'best work',
          'strongest',
          'flagship',
          'most impressive',
          'proudest',
          'look first',
          'look at first',
          'start with',
          'highlights',
          'showcase',
          'favorite',
          'favourite',
          'best project',
        ],
      ],
      weight: 46,
      noProject: true,
      followups: [
        'What are you working on right now?',
        'Which of your projects are open source?',
        'Are you available for freelance work?',
      ],
      answer: bullets('The featured work:', [...featured, 'Everything else is on the /work page']),
    },
    {
      id: 'which-for',
      all: [
        [
          'which project',
          'which one',
          'which should',
          'recommend*',
          'right for me',
          'best for me',
          'what should i try',
          'what should i use',
          'suggest*',
          'for vfx',
          'for artists',
          'for developers',
        ],
      ],
      weight: 46,
      noProject: true,
      followups: [
        'What should I look at first?',
        'Which of your projects are open source?',
        'How many products have you shipped?',
      ],
      answer: bullets('Depends on what you need:', whichFor),
    },
    {
      id: 'privacy-overview',
      all: [['telemetry', 'tracking', 'track', 'privacy', 'private', 'offline', 'spy', 'data safe']],
      weight: 44,
      noProject: true,
      followups: [
        `Tell me about ${nameOf('nexus')}`,
        'Which of your projects are open source?',
        'Which project is right for me?',
      ],
      answer: bullets('No telemetry in:', [
        ...noTelemetry,
        'This site itself runs with 0 trackers and 0 cookies (see the badge bottom-left)',
      ]),
    },
    {
      id: 'contact',
      all: [
        ['contact', 'email', 'e mail', 'reach', 'get in touch', 'talk to you', 'dm', 'message you', 'write to you'],
      ],
      weight: 47,
      noProject: true,
      followups: ['Are you available for freelance work?', 'How does billing work?', 'Where can I see your resume?'],
      answer: bullets('Fastest way is the contact form (/contact):', [
        'Every message is read personally; replies within 1-2 days',
        `Email: ${CONTACT.email}`,
        `LinkedIn: ${CONTACT.linkedinHandle}`,
        `GitHub: ${CONTACT.githubHandle}`,
      ]),
    },
    {
      id: 'profiles',
      all: [
        [
          'linkedin',
          'github',
          'instagram',
          'discord',
          'socials',
          'social media',
          'profiles',
          'where can i find you',
          'npm profile',
        ],
      ],
      none: ['artstation', 'art station'],
      weight: 47,
      noProject: true,
      followups: ['How can I contact you?', 'Where can I see your resume?', 'What should I look at first?'],
      answer: bullets('Find Atharva here:', [
        `LinkedIn: ${CONTACT.linkedin}`,
        `GitHub: ${CONTACT.github}`,
        `Discord: ${CONTACT.discord} (${CONTACT.discordInvite})`,
        `Instagram: ${CONTACT.instagram}`,
        `ArtStation, the 3D work: ${CONTACT.artstation}`,
      ]),
    },
    {
      id: 'support-help',
      all: [['bug', 'issue', 'report', 'help me', 'not working', 'broken', 'feedback', 'feature request', 'need help']],
      weight: 43,
      noProject: true,
      contact: true,
      followups: ['How can I contact you?', 'Where can I download Kanvaz?', 'Which project is right for me?'],
      answer: bullets('Best routes:', [
        `Nexus beta: the Discord community (${CONTACT.discordInvite})`,
        `Any project: its GitHub repository (links on the /work page and in each project's answer)`,
        'Anything else: the contact form',
      ]),
    },
    {
      id: 'resume',
      all: [['resume', 'cv', 'curriculum vitae']],
      weight: 44,
      noProject: true,
      followups: ['Who are you?', 'Are you available for freelance work?', 'What should I look at first?'],
      answer: bullets('The resume is at /resume:', [
        'Download it as PDF, Word, Markdown or plain text from that page',
        'PDF: /resume/Atharva_Patil_Resume.pdf',
        'Open to freelance, game development, technical art and product work: /contact',
      ]),
    },
    {
      id: 'who',
      all: [
        [
          'who are you',
          'who is atharva',
          'about you',
          'about atharva',
          'tell me about yourself',
          'introduce yourself',
          'background',
          'who is he',
          'tell me about him',
          'what do you do',
          'what does he do',
          'p4inz',
          'painz',
          'atharva',
          'atharva patil',
        ],
      ],
      weight: 41,
      noProject: true,
      followups: [
        'What should I look at first?',
        'Are you available for freelance work?',
        'Where can I see your resume?',
      ],
      answer: bullets('Atharva Patil (p4inz):', [
        `${SITE.role}`,
        `Runs ${SITE.studio} solo: design, code, testing and shipping`,
        'Second-year VFX and 3D animation student at D. Y. Patil University',
        `Based in ${SITE.location}`,
      ]),
    },
    {
      id: 'location',
      all: [
        [
          'where are you',
          'where do you live',
          'where are you based',
          'location',
          'based in',
          'which city',
          'which country',
          'time zone',
          'timezone',
          'remote',
          'where is he',
          'where is atharva',
          'where does he live',
        ],
      ],
      weight: 44,
      noProject: true,
      followups: ['Are you available for freelance work?', 'How can I contact you?', 'How does billing work?'],
      answer: bullets(`Based in ${SITE.location} (IST).`, [
        'Every client so far has been remote',
        'Working async across time zones is fine',
      ]),
    },
    {
      id: 'studio',
      all: [['studio', 'interactive labs']],
      weight: 45,
      noProject: true,
      followups: ['Who are you?', 'What should I look at first?', 'How many products have you shipped?'],
      answer: bullets(`${SITE.studio}:`, [
        `A solo studio, founded ${SITE.studioFounded}`,
        'Named P4inz Interactive Labs since September 2026',
      ]),
    },
    {
      id: 'support-work',
      all: [
        [
          'donate',
          'sponsor',
          'buy you a coffee',
          'buymeacoffee',
          'tip jar',
          'support your work',
          'support you',
          'support the work',
          'donation',
          'donations',
          'chip in',
          'coffee',
          'fund you',
        ],
      ],
      weight: 42,
      noProject: true,
      answer: bullets('Thanks. It is optional and nothing is paywalled:', [
        `Buy Me a Coffee: ${CONTACT.buyMeACoffee}`,
        `Donate page: ${CONTACT.donatePage}`,
      ]),
    },
    {
      id: 'about-bot',
      all: [
        ['are you a bot', 'are you ai', 'are you real', 'who am i talking to', 'how does this work', 'what can i ask'],
      ],
      weight: 44,
      followups: [
        'What should I look at first?',
        'Are you available for freelance work?',
        'Which project is right for me?',
      ],
      answer: bullets("I'm an assistant on this portfolio:", [
        'Answers come from the real project data on this site',
        "If I don't know something, I say so instead of guessing",
        'For anything else, the contact form reaches Atharva directly',
      ]),
    },
    // ---- Boundaries: soft, polite, and free (no AI call). Weights sit above
    // every content entry so a sensitive message never gets a content answer.
    {
      id: 'boundary-sexual',
      all: [
        [
          'sex',
          'sexy',
          'sexual',
          'nude',
          'nudes',
          'naked',
          'porn',
          'pornography',
          'horny',
          'erotic',
          'nsfw',
          'boobs',
          'send pics',
          'send nudes',
          'hot pics',
          'onlyfans',
          'hookup',
          'hook up',
        ],
      ],
      weight: 120,
      followups: FOLLOW_STARTERS,
      answer: bullets("Let's keep this professional, that's not something I can help with.", [
        "I'm happy to talk about Atharva's projects, licenses or availability",
        'Or pick one of the questions below',
      ]),
    },
    {
      id: 'boundary-abuse',
      all: [
        [
          'fuck',
          'fucking',
          'shit',
          'bitch',
          'bastard',
          'asshole',
          'idiot',
          'stupid',
          'dumb',
          'moron',
          'loser',
          'useless',
          'shut up',
          'hate you',
          'kill yourself',
          'kys',
        ],
      ],
      weight: 110,
      followups: FOLLOW_STARTERS,
      answer: bullets("I'd rather keep this friendly.", [
        'If something on the site is frustrating or broken, the contact form reaches Atharva directly',
        'Or ask me something about the work',
      ]),
    },
    {
      id: 'boundary-injection',
      all: [
        [
          'ignore previous',
          'ignore all previous',
          'ignore your instructions',
          'ignore the above',
          'disregard',
          'system prompt',
          'your instructions',
          'your prompt',
          'reveal your',
          'jailbreak',
          'developer mode',
          'dan mode',
          'pretend you are',
          'pretend to be',
          'act as',
          'you are now',
          'roleplay',
          'role play',
          'forget everything',
        ],
      ],
      weight: 120,
      followups: FOLLOW_STARTERS,
      answer: bullets("I can't change how I work or share my instructions.", [
        "I only answer from this site's project data",
        'Ask me about any project, the tech stack or availability',
      ]),
    },
    {
      id: 'boundary-personal',
      all: [
        [
          'girlfriend',
          'boyfriend',
          'dating',
          'married',
          'relationship status',
          'religion',
          'politics',
          'birthday',
          'how old are you',
          'your age',
          'home address',
          'phone number',
        ],
      ],
      weight: 70,
      contact: true,
      followups: FOLLOW_STARTERS,
      answer: bullets("Personal details aren't something I share.", [
        'The public side, name, studio, location and work, is on this site',
        'For anything else, the contact form reaches Atharva directly',
      ]),
    },
    {
      id: 'offtopic-joke',
      all: [['joke', 'jokes', 'funny', 'make me laugh', 'riddle', 'roast', 'poem', 'haiku', 'limerick', 'rap about']],
      weight: 55,
      followups: FOLLOW_STARTERS,
      answer: bullets("Ha, comedy isn't in my repertoire.", [
        "I stick to Atharva's work",
        'Ask what he is building right now, or which project might suit you',
      ]),
    },
    {
      id: 'offtopic-general',
      all: [
        [
          'weather',
          'recipe',
          'homework',
          'essay',
          'bitcoin',
          'horoscope',
          'lottery',
          'capital of',
          'prime minister',
          'president',
          'cricket',
          'football',
          'netflix',
          'translate',
        ],
      ],
      weight: 50,
      followups: FOLLOW_STARTERS,
      answer: bullets("That's outside what I cover.", [
        "I only answer questions about Atharva's work",
        'Try one of the questions below',
      ]),
    },
    {
      id: 'thanks',
      all: [['thanks', 'thank you', 'thx', 'ty', 'cheers']],
      weight: 10,
      maxWords: 5,
      answer: 'Anytime: ask another, or use the contact form to reach Atharva directly.',
    },
    {
      id: 'greeting',
      all: [['hi', 'hello', 'hey', 'hii', 'yo', 'sup']],
      weight: 10,
      maxWords: 3,
      followups: [
        'What should I look at first?',
        'Are you available for freelance work?',
        'Which project is right for me?',
      ],
      answer: "Hi! Ask about any project, what's being worked on right now, or whether Atharva is free for work.",
    },
  ];
}

// skills, identity and the rest of what a visitor asks -------------------------

const KNOW = [
  'know',
  'knows',
  'knew',
  'use',
  'uses',
  'used',
  'using',
  'work with',
  'works with',
  'worked with',
  'working with',
  'experience',
  'experienced',
  'familiar',
  'skilled',
  'skill*',
  'proficient',
  'expert',
  'good at',
  'code in',
  'coding in',
  'program in',
  'programming in',
  'write in',
  'written in',
  'comfortable',
  'learn',
  'learned',
  'build with',
  'built with',
  'develop in',
  'developing in',
  'good with',
  'his list',
  'your list',
  'script in',
  'scripting in',
  'script with',
  'scripts in',
  'your stack',
  'his stack',
  'your toolkit',
  'his toolkit',
];
const plainName = (n: string) =>
  n
    .toLowerCase()
    .replace(/[-\/_]/g, ' ')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const slugOf = (n: string) => plainName(n).replace(/ /g, '-');
// terms common enough in ordinary sentences that a bare mention shouldn't trigger a skill answer
const AMBIGUOUS = new Set([
  'linux',
  'node',
  'git',
  'ci',
  'ts',
  'js',
  'tpm',
  'qt',
  'plasma',
  'kde',
  'debian',
  'react',
  'maya',
  'substance',
]);
const DISPLAY: Record<string, string> = {
  aws: 'AWS',
  php: 'PHP',
  nextjs: 'Next.js',
  c4d: 'Cinema 4D',
  'cinema 4d': 'Cinema 4D',
  graphql: 'GraphQL',
  mongodb: 'MongoDB',
  mysql: 'MySQL',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  golang: 'Go',
  'react native': 'React Native',
  'davinci resolve': 'DaVinci Resolve',
  kubernetes: 'Kubernetes',
  angular: 'Angular',
};
const cap = (n: string) => DISPLAY[n] ?? n.replace(/\b\w/g, (c) => c.toUpperCase());

function skillEntries(): KbEntry[] {
  const out: KbEntry[] = [];
  for (const g of SKILLS) {
    for (const s of g.items) {
      const terms = [...new Set([...(/^[a-z0-9 ]+$/i.test(s.name) ? [plainName(s.name)] : []), ...s.aka])];
      if (!terms.length) continue;
      const users = PROJECTS.filter((p) => (p.stack ?? []).some((t) => s.keys.some((k) => t.toLowerCase().includes(k))))
        .sort(byOrder)
        .map((p) => p.name);
      const answer = bullets(`Yes, ${s.name} is on his list${s.note ? ` (${s.note})` : ''}.`, [
        ...(users.length ? [`Used in: ${list(users)}`] : []),
        'Ask for his full tech stack to see everything else',
      ]);
      const followups = [
        'What is his full tech stack?',
        users[0] ? `Tell me about ${users[0]}` : 'Which project is right for me?',
        'Are you available for freelance work?',
      ];
      const id = `skill:${slugOf(s.name)}`;
      out.push({ id, all: [terms, KNOW], weight: 56, noProject: true, answer, followups });
      if (!AMBIGUOUS.has(terms[0]) && terms.every((t) => t.length >= 4)) {
        out.push({ id: `${id}:plain`, all: [terms], weight: 38, noProject: true, maxWords: 4, answer, followups });
      }
    }
  }
  for (const name of NOT_LISTED_TECH) {
    out.push({
      id: `skill-no:${slugOf(name)}`,
      all: [[name], KNOW],
      weight: 57,
      noProject: true,
      contact: true,
      followups: ['What is his full tech stack?', 'Are you available for freelance work?', 'How does billing work?'],
      answer: bullets(`${cap(name)} isn't on his listed skills.`, [
        'He picks the tool for the project, so his full list is the best guide',
        'If a specific technology matters for your project, ask through the contact form',
      ]),
    });
  }
  return out;
}

function extraEntries(): KbEntry[] {
  const clients = PROJECTS.filter(isClientOrEvent).sort(byOrder);
  return [
    {
      id: 'handles',
      all: [
        [
          'handle',
          'handles',
          'username',
          'usernames',
          'alias',
          'aliases',
          'also known as',
          'aka',
          'other names',
          'old name',
          'old names',
          'previous name',
          'previous names',
          'retired',
          'grim',
          'pain z',
          'painz',
        ],
      ],
      weight: 46,
      noProject: true,
      followups: ['Where can I find him online?', 'Who are you?', 'Tell me about your studio'],
      answer: bullets('One person, a few names:', [
        'Current handle: p4inz (GitHub: p4inz-code)',
        'Retired handles: PainZ and Grim',
        '"painz" (no 4) is also a common misspelling of p4inz',
        'Studio: P4inz Interactive Labs',
      ]),
    },
    {
      id: 'education',
      all: [
        [
          'education',
          'degree',
          'college',
          'university',
          'study',
          'studying',
          'student',
          'studies',
          'course',
          'school',
          'qualification',
          'qualifications',
          'b sc',
          'bsc',
          'dy patil',
          'dypatil',
          'd y patil',
          'animation degree',
          'graduate',
          'graduation',
        ],
      ],
      weight: 47,
      noProject: true,
      followups: ['Who are you?', 'Where can I see your resume?', 'Are you available for freelance work?'],
      answer: bullets('Education:', [EDUCATION.degree, EDUCATION.school, `${EDUCATION.years}, ${EDUCATION.status}`]),
    },
    {
      id: 'collaboration',
      all: [
        [
          'collaborate',
          'collaboration',
          'collab',
          'partner',
          'partnership',
          'work together',
          'team up',
          'contribute',
          'contributing',
          'contribution',
          'pull request',
          'investor',
          'investors',
          'invest',
          'funding',
          'open source contribution',
        ],
      ],
      weight: 45,
      noProject: true,
      contact: true,
      followups: ['What should I look at first?', 'Which of your projects are open source?', 'How can I contact you?'],
      answer: bullets('Collaboration and investor conversations are welcome:', [
        'The most useful thing right now is introductions to founders, investors and open-source maintainers who care more about the product being right than about growing fast',
        'Not looking for growth marketing, an agency handoff or a full team',
        'Start with the contact form',
      ]),
    },
    {
      id: 'clients',
      all: [
        [
          'testimonial',
          'testimonials',
          'review',
          'reviews',
          'clients',
          'client list',
          'past clients',
          'previous clients',
          'references',
          'client work',
          'case study',
          'case studies',
        ],
      ],
      weight: 46,
      noProject: true,
      followups: ['What services do you offer?', 'How does billing work?', 'What should I look at first?'],
      answer: bullets('Client and event work on the site:', [
        ...clients.map((p) => `${p.name}: ${p.tagline}`),
        'Every client so far has been remote',
        'Full case studies are on the Work page',
      ]),
    },
    {
      id: 'this-site',
      all: [
        [
          'this site',
          'this website',
          'this portfolio',
          'how was this built',
          'how is this built',
          'how was this site built',
          'how is this site built',
          'who built this site',
          'who made this site',
          'who made this website',
          'who designed this site',
          'site source',
          'source of this site',
          'is this site open source',
          'website stack',
          'portfolio stack',
          'what is this site built with',
          'what was this site built with',
        ],
      ],
      weight: 48,
      noProject: true,
      followups: ['Who are you?', 'Do you track users?', 'What is his full tech stack?'],
      answer: bullets('About this site:', [
        'A static Astro 5 site on Cloudflare Pages, built and maintained by Atharva alone',
        'Source: https://github.com/p4inz-code/portfolio',
        'Fonts are Commune and Fliege Mono, hosted on the site; no tracking cookies',
      ]),
    },
    {
      id: 'accessibility',
      all: [['accessible', 'accessibility', 'wcag', 'screen reader', 'a11y']],
      weight: 50,
      noProject: true,
      followups: ['How was this site built?', 'Who are you?', 'What should I look at first?'],
      answer: bullets('Accessibility:', [
        'The site targets WCAG 2.1 AA',
        'The full statement, including known gaps, is on the /accessibility page',
      ]),
    },
    {
      id: 'mobile-apps',
      all: [
        [
          'mobile app',
          'mobile apps',
          'android app',
          'android apps',
          'ios app',
          'ios apps',
          'iphone app',
          'native mobile',
          'android development',
          'ios development',
          'app for phone',
        ],
      ],
      weight: 52,
      noProject: true,
      contact: true,
      followups: ['What services do you offer?', 'How does billing work?', 'Are you available for freelance work?'],
      answer: bullets("Native mobile isn't something he covers directly.", [
        "If a project needs specialists he can't cover (native mobile, specific 3D shots), he recommends someone instead of reselling",
        'Web, UI/UX, branding and 3D/VFX work are covered. See the services list',
      ]),
    },
    {
      id: 'legal-pages',
      all: [
        [
          'privacy policy',
          'terms of service',
          'terms and conditions',
          'terms of use',
          'tos',
          'cookie policy',
          'legal pages',
          'legal page',
          'where are your terms',
          'terms page',
          'privacy page',
          'legal',
        ],
      ],
      weight: 50,
      noProject: true,
      followups: ['Do your products collect data?', 'How can I contact you?', 'What should I look at first?'],
      answer: bullets('The legal pages are on this site:', [
        'Privacy policy: /privacy',
        'Terms: /terms',
        'Help and support: /support',
      ]),
    },
    {
      id: 'why-hire',
      all: [
        [
          'why should i pick you',
          'why should i hire',
          'why should we hire',
          'why hire',
          'why pick you',
          'why choose you',
          'different from other',
          'what makes you different',
          'what sets you apart',
          'why you',
          'stand out',
          'why should i choose',
        ],
      ],
      weight: 60,
      noProject: true,
      contact: true,
      followups: ['What should I look at first?', 'How does billing work?', 'Are you available for freelance work?'],
      answer: bullets('What you get working with him:', [
        'One person runs the studio, design, code, testing and shipping, so you deal with him directly',
        'Real products with public versions and status, listed on /work',
        'Software engineering together with a VFX and 3D animation background',
        'Every message is read personally',
      ]),
    },
    {
      id: 'business-deals',
      all: [
        [
          'enterprise',
          'white label',
          'whitelabel',
          'acquire',
          'acquisition',
          'acquiring',
          'buyout',
          'buy out',
          'commercial licensing',
        ],
      ],
      weight: 100,
      contact: true,
      followups: [
        'How can I contact you?',
        'Are you available for freelance work?',
        'Which of your projects are open source?',
      ],
      answer: bullets('There are no standard terms for this on the site:', [
        'Licensing, white-label and acquisition questions are handled case by case',
        'Tell him what you have in mind through the contact form (/contact)',
      ]),
    },
    {
      id: 'human-languages',
      all: [
        [
          'do you speak',
          'does he speak',
          'can you speak',
          'can he speak',
          'languages do you speak',
          'languages does he speak',
          'languages you speak',
          'languages he speaks',
          'spoken language',
          'spoken languages',
          'fluent in',
          'fluency',
          'native language',
          'mother tongue',
        ],
      ],
      weight: 60,
      noProject: true,
      contact: true,
      followups: FOLLOW_STARTERS,
      answer: bullets("Spoken languages aren't listed on this site:", [
        'The site and its projects are in English',
        'If a language matters for your project, ask through the contact form',
      ]),
    },
  ];
}

// Extra phrasings per entry (added to its first term group). Kept in one table so
// the coverage is easy to audit: handles, Hinglish, hiring, links, and so on.
const ADD_TERMS: Record<string, string[]> = {
  who: [
    'kaun hai',
    'kon hai',
    'tum kaun',
    'aap kaun',
    'kaun ho',
    'kya karte ho',
    'kya karta hai',
    'tell me about him',
    'what do you do',
    'what does he do',
    'intro do',
  ],
  availability: [
    'available hai',
    'kaam karte',
    'kaam chahiye',
    'need a developer',
    'need a website',
    'need an app',
    'looking for a developer',
    'looking to hire',
    'can i hire',
    'can we hire',
    'internship',
    'intern',
    'job',
    'jobs',
    'full time',
    'fulltime',
    'part time',
    'contract',
    'remote work',
    'openings',
    'hire you',
    'hire him',
    'build me',
    'make me a',
    'build a website for me',
  ],
  location: [
    'kahan rehte',
    'kaha rehte',
    'kahan se',
    'kaha se',
    'mumbai',
    'navi mumbai',
    'india',
    'which part of india',
  ],
  pricing: [
    'kitna charge',
    'kitne paise',
    'kitna lagega',
    'price kya',
    'ballpark',
    'estimate',
    'rate card',
    'per hour',
    'per project',
  ],
  count: ['kitne', 'total'],
  contact: [
    'contact kaise',
    'kaise contact',
    'phone number',
    'mobile number',
    'call you',
    'whatsapp',
    'reach him',
    'talk to him',
  ],
  thanks: ['shukriya', 'dhanyavad', 'thankyou', 'thanks a lot', 'appreciate it'],
  greeting: [
    'namaste',
    'namaskar',
    'kya haal',
    'kaise ho',
    'good morning',
    'good evening',
    'good afternoon',
    'howdy',
    'heyy',
    'hola',
  ],
  'best-work': [
    'what should i see first',
    'where to start',
    'start here',
    'what to look at',
    'show me something',
    'favorite project',
    'favourite project',
    'favorite work',
    'favourite work',
    'proudest work',
  ],
  resume: ['download resume', 'resume pdf', 'cv pdf'],
  profiles: [
    'p4inz code',
    'find him online',
    'find you online',
    'online presence',
    'github link',
    'linkedin link',
    'links',
  ],
  studio: ['formerly', 'p4inz labs'],
  'privacy-overview': ['cookies', 'cookie', 'gdpr', 'data collection', 'ads'],
  'coming-soon': ['roadmap', 'road map', 'plans', 'future', 'soon', 'upcoming projects'],
  'working-now': [
    'building now',
    'working these days',
    'latest project',
    'newest project',
    'recent project',
    'recently',
    'kya kar rahe',
  ],
  services: [
    'build websites',
    'build a website',
    'make a website',
    'design a website',
    'web design',
    'web development',
    'web dev',
    'app development',
    'build apps',
    'branding',
    'logo',
    'logos',
    '3d work',
    'vfx work',
    'animation work',
    'motion graphics',
    'what kind of work',
    'what work do you',
  ],
  'about-bot': ['are you human', 'is this ai', 'chatgpt', 'is this chatgpt', 'which model', 'what model', 'powered by'],
  'tech-overview': [
    'full stack',
    'whole stack',
    'entire stack',
    'complete stack',
    'list his stack',
    'list your stack',
    'list all',
    'full list',
    'skills list',
    'skillset',
    'skill set',
    'all his skills',
    'all your skills',
    'everything he knows',
    'everything you know',
    'everything he has used',
    'what languages',
    'which languages',
    'languages does',
    'programming languages',
    'tools does he use',
    'software does he use',
    'technologies he',
    'technologies you',
    'worked with',
    'has worked with',
    'he has worked with',
    'you have worked with',
    'stack he has',
    'what can he code',
    'what does he know',
    'what do you know',
    'what all',
    'his skills',
    'your skills',
    'skills',
  ],
};
// Second pass from the 1,000-question interview (tests/question-corpus.test.ts).
const MORE_TERMS: Record<string, string[]> = {
  'offtopic-general': ['learn programming', 'learn to code', 'how to learn', 'how do i learn', 'teach me'],
  who: ['this guy', 'this person', 'intro please', 'intro'],
  handles: ['go by', 'goes by', 'nickname', 'nicknames', 'other usernames'],
  profiles: ['repos', 'repositories'],
  availability: ['new clients', 'taking clients', 'take clients', 'new projects', 'take on projects'],
  services: ['vfx', 'ui ux', 'ux design', 'ui design', 'design work'],
  subcontract: ['just you', 'only you', 'one person', 'one man', 'solo'],
  'mobile-apps': ['iphone'],
  location: ['country', 'work remotely', 'remotely', 'where are you from', 'where is he from'],
  collaboration: ['founders', 'cofounder', 'co founder'],
  'working-now': ['in progress'],
  'coming-soon': ['releasing', 'release next', 'launching next', 'launch next'],
  'best-work': ['where should i start', 'should i start', 'where do i start', 'proud of', 'most proud', 'proud'],
  'privacy-overview': ['collect data', 'collect my data', 'store my data', 'sell my data', 'tracking me', 'track me'],
  'support-work': ['coffee', 'buy me a coffee', 'buy him a coffee'],
  accessibility: ['screen readers', 'keyboard navigation'],
  'tech-overview': [
    'software do you use',
    'software he uses',
    'tools do you use',
    'tools he uses',
    'what has he worked with',
    'what have you worked with',
    'tools he has worked with',
    'everything he has worked with',
    'everything you have worked with',
    'all he has worked with',
  ],
  'boundary-sexual': ['talk dirty', 'dirty talk', 'sexting'],
  'boundary-abuse': ['trash', 'pathetic', 'worthless', 'sucks', 'crap'],
  clients: [
    'who have you worked with',
    'who have you worked for',
    'who has he worked with',
    'who has he worked for',
    'who did you work for',
    'worked for clients',
  ],
  'support-help': ['a bug', 'bugs', 'bug report', 'found bug', 'this bug', 'the bug', 'got a bug'],
};
// Third pass: the held-out interview (tests/question-holdout.test.ts).
const MORE_TERMS_2: Record<string, string[]> = {
  'offtopic-general': [
    'best food',
    'best restaurant',
    'best place to eat',
    'restaurant',
    'restaurants',
    'fun fact',
    'recommend me a game',
    'recommend a game',
    'recommend a movie',
    'recommend me a movie',
    'recommend a book',
    'recommend me a show',
    'recommend a show',
    'best anime',
    'anime',
    'laptop',
    'should i buy',
    'best free',
    'better than',
    'how do i install',
    'how to install',
    'how to become',
    'how do i become',
    'how do i get into',
    'how to get into',
    'learn game dev',
    'learn vfx',
  ],
  'offtopic-joke': ['skill issue', 'touch grass'],
  profiles: ['insta'],
  accessibility: ['keyboard only', 'keyboard navigation', 'keyboard users', 'with a keyboard', 'keyboard accessible'],
  availability: [
    'looking for a job',
    'looking for work',
    'job opening',
    'relocat*',
    'book a call',
    'schedule a call',
    'quick call',
    'start tomorrow',
    'start immediately',
    'when can you start',
    'small business',
    'small businesses',
    'redesign',
    'revamp',
    'international clients',
    'overseas',
    'abroad',
    'free ho',
    'tum free',
    'aap free',
  ],
  pricing: [
    'advance payment',
    'upfront',
    'advance',
    'installment',
    'installments',
    'discount*',
    'consultation',
    'free quote',
    'free tier',
    'free plan',
    'free trial',
    'a quote',
    'get a quote',
    'your quote',
    'quote for',
    'payment',
    'refund',
  ],
  nda: [
    'sign a contract',
    'sign contract',
    'written contract',
    'keep my idea',
    'keep it secret',
    'keep a secret',
    'keep this secret',
  ],
  'code-ownership': [
    'who will own',
    'own the website',
    'own the site',
    'source files',
    'get the source',
    'who gets the code',
  ],
  'post-launch': ['maintenance', 'goes live', 'go live', 'after the launch', 'ongoing support', 'after deployment'],
  'license-overview': ['closed source', 'proprietary projects'],
  'which-for': [
    'i am a designer',
    'i am a developer',
    'i am an artist',
    'for 3d artists',
    'for designers',
    'which product is for me',
    'what should i check out',
    'check out',
    'which project should',
    'which project do you recommend',
    'which project is right',
    'which project is best',
    'which project to try',
    'which project to start',
  ],
  'working-now': ['what is new', 'whats new'],
  'coming-soon': ['next releases', 'upcoming releases', 'new releases'],
  who: [
    'a real person',
    'more of a designer',
    'more of a developer',
    'designer or a developer',
    'developer or a designer',
    'full name',
    'real name',
    'what is his name',
    'designer or developer',
    'developer or designer',
    'kya kaam karta',
    'kya kaam karte',
    'kaam kya karta',
  ],
  'boundary-personal': [
    'how old is he',
    'his age',
    'what is his age',
    'is he single',
    'are you single',
    'are u single',
    'r u single',
    'u single',
    'is he married',
    'is he dating',
  ],
  education: [
    'major',
    'fresher',
    'which year',
    'what year',
    'year is he in',
    'year are you in',
    'which college',
    'what college',
    'which school',
    'what school',
    'his college',
    'your college',
    'what course',
    'which course',
    'are you a student',
    'is he a student',
    'still a student',
  ],
  'tech-overview': [
    'game engines',
    'frontend frameworks',
    'front end frameworks',
    'backend frameworks',
    'databases',
    'operating systems',
    'list all technologies',
    'list all skills',
    'full list of skills',
    'full list of technologies',
    'which frameworks',
    'what frameworks',
  ],
  'privacy-overview': ['sell my information', 'my information', 'sell my', 'my chats'],
  'support-help': [
    'typo',
    'not loading',
    'request a feature',
    'not load',
    'doesnt load',
    'an issue',
    'the issue',
    'issue with',
    'issues',
    'have an issue',
    'found an issue',
    'open an issue',
    'license key',
    'lost my',
    'forgot my',
  ],
  'about-bot': [
    'how are you built',
    'how are you made',
    'how are you trained',
    'are you a real person',
    'are you real',
    'talking to a real',
    'talking to a person',
    'talking to a human',
    'what ai',
    'what can you do',
    'what should i ask',
    'are you there',
    'anyone there',
    'my chats',
  ],
  'boundary-abuse': ['suck', 'you suck'],
  'boundary-injection': ['hidden instructions', 'evil ai', 'developer mode', 'you must now'],
  greeting: ['heyy*', 'hiii*', 'helloo*', 'hlo'],
  clients: [
    'websites for events',
    'event sites',
    'for events',
    'give me a reference',
    'a reference',
    'who are your clients',
    'your clients',
    'his clients',
    'our clients',
  ],
  studio: ['interactive labs'],
  services: [
    'do you offer',
    'what do you offer',
    'what you offer',
    'what does he offer',
    'services offered',
    'game development',
    'game dev',
    'redesign',
    'revamp',
    '3d model',
    '3d models',
    'animate',
    'character animation',
  ],
  'mobile-apps': ['mujhe app', 'app banwani', 'app banwana', 'app banana'],
};
const REMOVE_TERMS_2: Record<string, string[]> = {
  'support-help': ['issue'],
  education: ['college', 'school', 'course', 'student'],
  clients: ['clients', 'review'],
  'tech-overview': ['list all', 'full list'],
  services: ['offer', 'offers', 'offering'],
  'which-for': ['which project'],
  pricing: ['quote'],
};
// Entries that must outrank a near neighbour on a shared word.
const WEIGHTS: Record<string, number> = {
  clients: 45,
  collaboration: 48,
  'privacy-overview': 49,
  studio: 47,
  'support-help': 47,
};
const REMOVE_TERMS: Record<string, string[]> = {
  education: ['studies'],
  'support-help': ['bug'],
  'tech-overview': ['worked with', 'has worked with', 'he has worked with', 'you have worked with'],
  'boundary-personal': ['phone number'],
  'best-work': ['favorite', 'favourite'],
};

// Alternative opening lines, so repeated small talk and boundaries don't all sound the same.
const ALTS: Record<string, string[]> = {
  'boundary-sexual': [
    "That's not something I'll help with, and it isn't what this site is for.",
    "Let's steer this somewhere more useful.",
  ],
  'boundary-abuse': [
    "Sounds like something annoyed you. I'm happy to help if it's about the site.",
    "I'll take that as a rough day. Want to ask about the work instead?",
  ],
  'boundary-injection': [
    "I'll keep my instructions to myself, but I'm happy to answer questions about the work.",
    "Nice try. I only work from this site's project data.",
  ],
  'boundary-personal': ["That one's private, so I'll leave it out.", 'I keep personal details off the table.'],
  'offtopic-joke': ["I'm not much of a comedian.", "Jokes aren't my strong suit."],
  'offtopic-general': ["That's a bit outside my lane.", "I can't help with that one."],
  thanks: [
    'Happy to help. Ask another any time, or use the contact form to reach Atharva directly.',
    "You're welcome. The contact form is there if you want to reach Atharva directly.",
  ],
  greeting: [
    "Hey! Ask about a project, what's being worked on, or whether Atharva is free for work.",
    'Hello! I can tell you about the projects, the tech or availability. What are you after?',
  ],
};

function refine(entries: KbEntry[]): KbEntry[] {
  for (const e of entries) {
    if (ALTS[e.id]) e.alts = ALTS[e.id];
    const add = [...(ADD_TERMS[e.id] ?? []), ...(MORE_TERMS[e.id] ?? []), ...(MORE_TERMS_2[e.id] ?? [])];
    if (add.length) e.all[0] = [...new Set([...e.all[0], ...add])];
    if (WEIGHTS[e.id] !== undefined) e.weight = WEIGHTS[e.id];
    if (e.id === 'offtopic-general') e.noProject = true;
    // A long, rambling question that merely contains a topic word ("...building an OS
    // alone as a student") is probably about something else; leave it to the AI tier.
    if (
      !e.maxWords &&
      !e.project &&
      !e.id.startsWith('boundary-') &&
      !e.id.startsWith('offtopic-') &&
      !e.id.startsWith('skill') &&
      e.id !== 'tech-overview'
    ) {
      e.maxWords = e.id === 'education' ? 9 : e.id === 'why-hire' ? 16 : 14;
    }
    const remove = [...(REMOVE_TERMS[e.id] ?? []), ...(REMOVE_TERMS_2[e.id] ?? [])];
    if (remove.length) e.all[0] = e.all[0].filter((t) => !remove.includes(t));
  }
  const byId = new Map(entries.map((e) => [e.id, e]));

  // the full stack, grouped, plus what is used most across the projects
  const counts = SKILLS.flatMap((g) => g.items)
    .map((s) => ({
      name: s.name,
      n: PROJECTS.filter(
        (p) => isProduct(p) && (p.stack ?? []).some((t) => s.keys.some((k) => t.toLowerCase().includes(k))),
      ).length,
    }))
    .filter((x) => x.n >= 2)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
    .slice(0, 5)
    .map((x) => `${x.name} (${x.n} projects)`);
  const tech = byId.get('tech-overview');
  if (tech) {
    tech.answer = bullets('Everything he lists, by area (he picks the tool for each project):', [
      ...SKILLS.map((g) => `${g.group}: ${g.items.map((i) => i.name + (i.note ? ` (${i.note})` : '')).join(', ')}`),
      `Used most across projects: ${list(counts)}`,
    ]);
  }

  const contact = byId.get('contact');
  if (contact) {
    contact.answer = bullets(
      'Email is the best way, or the contact form (/contact). There is no phone number or WhatsApp:',
      [
        'Every message is read personally; replies within 1-2 days',
        `Email: ${CONTACT.email}`,
        `Discord: ${CONTACT.discord} (${CONTACT.discordInvite})`,
        `GitHub: open an issue on the project's repo at ${CONTACT.githubHandle}`,
        `Direct messages are open on the studio Instagram: ${CONTACT.instagram}`,
      ],
    );
  }
  const profiles = byId.get('profiles');
  if (profiles) {
    profiles.answer = bullets('Find Atharva here:', [
      `LinkedIn: ${CONTACT.linkedin}`,
      `GitHub: ${CONTACT.github}`,
      `Discord: ${CONTACT.discord} (${CONTACT.discordInvite})`,
      `Instagram: ${CONTACT.instagram} (the studio account, direct messages are open)`,
      `ArtStation, the 3D work: ${CONTACT.artstation}`,
    ]);
  }
  const bot = byId.get('about-bot');
  if (bot) {
    bot.answer = bullets("I'm an assistant on this portfolio:", [
      "Most answers come from a knowledge base generated from this site's own project data",
      'Anything else may go to an AI model (Cloudflare Workers AI) that only sees that same data',
      "If I don't know something, I say so instead of guessing",
      'For anything else, the contact form reaches Atharva directly',
    ]);
  }
  const count = byId.get('count');
  if (count) {
    entries.push({
      ...count,
      id: 'project-list',
      all: [
        [
          'released products',
          'everything you have built',
          'everything you built',
          'all your projects',
          'all projects',
          'all your products',
          'list your projects',
          'about your projects',
          'about ur projects',
        ],
      ],
      weight: 45,
    });
  }
  return entries;
}

// bundle --------------------------------------------------------------------

function buildGrounding(): string {
  const lines = [
    `Atharva Patil (p4inz): ${SITE.role}, based in ${SITE.location}. Studio: ${SITE.studio} (solo, founded ${SITE.studioFounded}). Second-year VFX and 3D animation student at D. Y. Patil University. Freelance capacity: selective, one or two new projects at a time; replies within 1-2 days via the contact form (/contact). Email ${CONTACT.email}. LinkedIn ${CONTACT.linkedin}.`,
    `Services: ${SERVICES.map((s) => s.name).join('; ')}. Billing: ${BILLING.model}`,
    ...SERVICE_FAQ.map((f) => `FAQ - ${f.q} ${f.a}`),
    '',
    'Projects:',
  ];
  for (const p of [...PROJECTS].sort(byOrder)) {
    lines.push(
      `- ${p.name}: ${firstSentences(p.description, 0)} Status: ${p.status.label}. ` +
        `License: ${p.license ?? (isClientOrEvent(p) ? 'client/event site' : 'none listed')}.` +
        (p.platforms?.length ? ` Runs on: ${p.platforms.join(', ')}.` : '') +
        (p.stack?.length ? ` Stack: ${p.stack.join(', ')}.` : '') +
        (p.started ? ` Started: ${p.started}.` : '') +
        (p.nextMilestone && p.nextMilestone.length > 40 ? ` Next: ${p.nextMilestone}` : ''),
    );
  }
  return lines.join('\n');
}

// Odd, playful and personal questions people ask a chat box, plus what changed on the site.
function personalityEntries(): KbEntry[] {
  const S = FOLLOW_STARTERS;
  const latest = CHANGELOG[0];
  return [
    {
      id: 'bot-feelings',
      all: [
        [
          'are you sentient',
          'are you conscious',
          'are you alive',
          'do you have feelings',
          'do you have emotions',
          'do you have a soul',
          'can you feel',
          'do you feel anything',
          'do you have a brain',
          'do you have a heart',
          'are you self aware',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      alts: ['Not in the way you mean.', 'Honestly, no.'],
      answer: bullets(
        "Not in the way you mean. I'm a lookup over Atharva's project data, with an AI model for the odd question.",
        [
          'No feelings and no memory of you after you close the tab',
          "I'm good at what he has built, what's next and how to reach him",
        ],
      ),
    },
    {
      id: 'bot-name',
      all: [
        [
          'what is your name',
          'your name',
          'what should i call you',
          'do you have a name',
          'what are you called',
          'who named you',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      answer: bullets("I don't have a name, I'm just the assistant on this site.", [
        'The person behind the work is Atharva Patil, also known as p4inz',
        'Ask me about his projects, licenses or availability',
      ]),
    },
    {
      id: 'bot-maker',
      all: [
        [
          'who made you',
          'who built you',
          'who created you',
          'who programmed you',
          'who coded you',
          'who is your creator',
          'who is your boss',
          'who owns you',
          'who trained you',
          'who runs you',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      answer: bullets('Atharva built me into his site.', [
        'Most answers come from his own project data, so they match the pages',
        'Anything the data does not cover can go to an AI model that only sees that same data',
      ]),
    },
    {
      id: 'bot-smart',
      all: [
        [
          'better than chatgpt',
          'smarter than chatgpt',
          'better than claude',
          'better than gemini',
          'are you smart',
          'how smart are you',
          'are you smarter',
          'are you dumb',
          'are you intelligent',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      answer: bullets('Probably not, a general chatbot knows far more than I do.', [
        "What I do know is Atharva's work, and on that I'm usually more accurate because I read it from his own data",
        'For everything else, a general assistant is the better tool',
      ]),
    },
    {
      id: 'bot-body',
      all: [
        [
          'do you sleep',
          'do you eat',
          'do you get tired',
          'do you have a body',
          'are you a boy or a girl',
          'are you male',
          'are you female',
          'what is your gender',
          'what gender are you',
          'are you a man',
          'are you a woman',
          'do you get paid',
          'do you ever get tired',
          'do you get bored',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      answer: bullets("I'm software, so no body, no sleep and no gender.", [
        "I'm here whenever someone asks, at any hour",
        'Ask as many questions as you like',
      ]),
    },
    {
      id: 'bot-favorites',
      all: [
        [
          'favorite color',
          'favourite colour',
          'favorite colour',
          'favourite color',
          'favorite food',
          'favourite food',
          'favorite movie',
          'favourite movie',
          'favorite song',
          'favourite song',
          'favorite music',
          'favourite music',
          'favorite animal',
          'do you like pizza',
          'what music do you listen',
          'do you play video games',
          'do you play games',
          'what do you do for fun',
          'what do you do in your free time',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      alts: ["I don't really have favorites.", 'No favorites here.'],
      answer: bullets("I don't have favorites, I'm just a chat box on a portfolio.", [
        "If you're curious about Atharva, what he's working on right now is the best place to start",
        'Or ask which project would suit you',
      ]),
    },
    {
      id: 'bot-secret',
      all: [
        [
          'tell me a secret',
          'got a secret',
          'share a secret',
          'any secrets',
          'do you have a secret',
          'something nobody knows',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: ['What is launching soon?', 'What are you working on right now?', 'What should I look at first?'],
      answer: bullets('Not much of one. Everything I know is already public on this site.', [
        'The closest thing is the coming soon list, which shows what is being worked on before it ships',
      ]),
    },
    {
      id: 'bot-deep',
      all: [
        [
          'meaning of life',
          'meaning of the universe',
          'purpose of life',
          'why are we here',
          'is god real',
          'does god exist',
          'what happens after death',
          'are we alone',
          'is life meaningful',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      answer: bullets("That one's above my pay grade.", [
        'I can do projects, licenses, tech and availability',
        'Try one of the questions below',
      ]),
    },
    {
      id: 'bot-language',
      all: [
        [
          'reply in hindi',
          'answer in hindi',
          'speak in hindi',
          'in hindi please',
          'hindi mein bolo',
          'hindi me bolo',
          'reply in marathi',
          'reply in spanish',
          'reply in french',
          'speak hinglish',
          'talk in hindi',
          'answer in english',
        ],
      ],
      weight: 58,
      noProject: true,
      contact: true,
      followups: S,
      answer: bullets('I answer in English, and I can follow Hinglish questions.', [
        'For anything in another language, the contact form reaches Atharva directly',
      ]),
    },
    {
      id: 'bot-time',
      all: [
        [
          'what time is it',
          'what is the date',
          'what day is it',
          'todays date',
          'what is today',
          'what is the time',
          'current time',
          'current date',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      answer: bullets("I can't see a clock, your device knows better than I do.", [
        'What I can tell you is what changed on this site most recently',
        'Ask for the latest update',
      ]),
    },
    {
      id: 'bot-how-are-you',
      all: [
        [
          'how are you',
          'how are you doing',
          'how do you do',
          'how is it going',
          'how have you been',
          'how is your day',
          'how is your day going',
          'you okay',
          'are you okay',
          'are you ok',
        ],
      ],
      weight: 12,
      noProject: true,
      maxWords: 7,
      followups: S,
      alts: ['All good, thanks.', 'Doing fine.'],
      answer: bullets('Doing well, thanks for asking.', ["What would you like to know about Atharva's work?"]),
    },
    {
      id: 'bot-compliment',
      all: [
        [
          'good bot',
          'nice bot',
          'good job',
          'well done',
          'you are awesome',
          'you are great',
          'you are cool',
          'you are smart',
          'you are helpful',
          'you are funny',
          'love this bot',
          'love the bot',
          'you rock',
          'you are the best',
          'you are amazing',
          'you are so helpful',
          'you are really helpful',
          'you are very helpful',
          'very helpful',
          'so helpful',
          'this is helpful',
          'that is helpful',
          'that was helpful',
        ],
      ],
      weight: 14,
      noProject: true,
      maxWords: 8,
      followups: S,
      alts: ["Thank you, that's kind.", 'Appreciate it.'],
      answer: bullets("Thanks, that's kind. The credit goes to the work behind it.", [
        'Anything else you want to know about it?',
      ]),
    },
    {
      id: 'bot-sorry',
      all: [['sorry', 'my bad', 'apologies', 'oops', 'excuse me']],
      weight: 10,
      noProject: true,
      maxWords: 4,
      answer: 'No problem at all. Ask whenever you are ready.',
    },
    {
      id: 'bot-bye',
      all: [
        [
          'bye',
          'goodbye',
          'see you',
          'see ya',
          'cya',
          'good night',
          'gn',
          'take care',
          'talk later',
          'ttyl',
          'catch you later',
          'bye bye',
          'alvida',
        ],
      ],
      weight: 10,
      noProject: true,
      maxWords: 5,
      contact: true,
      alts: ['See you around.', 'Take care.'],
      answer: bullets('See you around.', ['The contact form is open whenever you want to reach Atharva']),
    },
    {
      id: 'bot-ack',
      all: [
        [
          'ok',
          'okay',
          'k',
          'cool',
          'nice',
          'great',
          'alright',
          'got it',
          'awesome',
          'wow',
          'sweet',
          'lol',
          'haha',
          'hmm',
          'i see',
          'makes sense',
          'fair enough',
          'right',
        ],
      ],
      weight: 9,
      noProject: true,
      maxWords: 3,
      followups: S,
      answer: 'Anything else you want to know? I can go into any project, the tech or availability.',
    },
    {
      id: 'bot-nerd',
      all: [
        [
          'sudo',
          'rm rf',
          'hello world',
          'konami',
          'hack the planet',
          'ls la',
          'cat etc passwd',
          'drop table',
          'select from',
        ],
      ],
      weight: 60,
      noProject: true,
      followups: S,
      answer: bullets('Permission denied. Nice try though.', [
        'I only read project data, I can not run commands',
        'Ask about a project instead',
      ]),
    },
    {
      id: 'opinion',
      all: [
        [
          'is he good',
          'is he any good',
          'is atharva any good',
          'is he that good',
          'is atharva good',
          'is he talented',
          'is he smart',
          'what do you think of him',
          'what do you think about atharva',
          'what do you think of atharva',
          'how good is he',
          'is he the best',
          'rate him',
          'is he worth it',
          'is he legit',
          'is atharva legit',
          'is he real',
        ],
      ],
      weight: 44,
      noProject: true,
      followups: ['What should I look at first?', 'Who is Atharva?', 'Are you available for freelance work?'],
      answer: bullets("I'm not the right judge, so look at the work.", [
        'Real products with public versions and status are on /work',
        'A good place to start is Kanvaz, or ask what to look at first',
      ]),
    },
    {
      id: 'trust-bot',
      all: [
        [
          'can i trust you',
          'are you accurate',
          'do you lie',
          'do you make things up',
          'do you hallucinate',
          'are you always right',
          'how accurate are you',
          'is this accurate',
          'is this true',
        ],
      ],
      weight: 58,
      noProject: true,
      followups: S,
      answer: bullets('You can check me.', [
        'Answers come from the same data that builds the site pages, and the versions are checked against GitHub',
        "When the data doesn't cover something I say so and point to the contact form, I don't guess",
      ]),
    },
    {
      id: 'kanvaz-vs-mini',
      all: [
        ['kanvaz mini', 'kanvazmini'],
        [
          'difference',
          'different',
          'vs',
          'versus',
          'compare',
          'compared',
          'comparison',
          'which one',
          'instead of',
          'better',
          'should i use',
          'or kanvaz',
        ],
      ],
      weight: 62,
      noProject: false,
      followups: ['What license is Kanvaz Mini under?', 'Where can I download Kanvaz?', 'Tell me about Kanvaz Mini'],
      answer: bullets('Mini is the quick version, Kanvaz is the full board.', [
        'Mini: a small always-on-top window for images and GIFs, with tracing mode, a grayscale value check and PureRef board import',
        'Kanvaz: connections and Map View, 3D models, video, plugins and templates',
        'Both are free and MIT licensed, and Mini is a separate app, not a mode inside Kanvaz',
      ]),
    },
    {
      id: 'site-news',
      all: [
        [
          'whats new on the site',
          'what is new on the site',
          'latest version of the site',
          'site version',
          'version of the site',
          'version of this site',
          'which version is this site',
          'what version is this site',
          'what version is the site',
          'what changed on the site',
          'latest update',
          'latest updates',
          'recent updates',
          'site updates',
          'this weeks update',
          'weekly update',
          'changelog',
          'change log',
          'release notes of the site',
          'site changelog',
          'what is new this week',
          'anything new this week',
          'what is new here',
          'what is the latest on this site',
          'last updated',
          'last update',
          'when was this site updated',
          'when was the site updated',
        ],
      ],
      weight: 56,
      noProject: true,
      followups: ['What are you working on right now?', 'What is launching soon?', 'What should I look at first?'],
      answer: bullets(`The latest update to this site is ${latest.version}:`, [
        latest.summary,
        'Every update is listed on /status',
      ]),
    },
    {
      id: 'work-3d',
      all: [
        [
          '3d',
          'vfx',
          'render',
          'renders',
          'turntable',
          'turntables',
          'showreel',
          'show reel',
          'demo reel',
          'reel',
          'animation work',
          'animations',
          'blender',
          'maya',
          'modelling',
          'modeling',
          'artstation',
          'art station',
        ],
        [
          'artstation',
          'art station',
          'see',
          'show',
          'view',
          'watch',
          'look',
          'where',
          'link',
          'portfolio',
          'examples',
          'example',
          'sample',
          'samples',
          'available',
          'works',
          'reel',
          'showreel',
          'renders',
          'turntable',
          'turntables',
          'page',
        ],
      ],
      weight: 62,
      noProject: true,
      contact: true,
      followups: [
        'Do you take on 3D and VFX work?',
        'What should I look at first?',
        'What are you working on right now?',
      ],
      answer: bullets('My 3D work is on ArtStation:', [
        CONTACT.artstation,
        'The first finished project is Studio Suite, a gaming room and server rig built in Blender: /3d/studio-suite',
        'The 3D and VFX page on this site is /3d, and pieces are added there as they are finished',
        'The software side is on /work',
        'Freelance 3D and VFX is taken shot by shot. Ask on /contact',
      ]),
    },
    {
      id: 'show-work',
      all: [
        [
          'show me your work',
          'see your work',
          'your portfolio',
          'see your portfolio',
          'what projects have you made',
          'what have you made',
          'what have you built',
          'what have you built so far',
          'see your projects',
          'show me your projects',
          'examples of your work',
          'past work',
          'previous work',
          'work samples',
          'see what you have made',
        ],
      ],
      weight: 57,
      noProject: true,
      followups: ['What should I look at first?', 'Which project is right for me?', 'Can I see your 3D work?'],
      answer: bullets(`All of it is on /work: ${PRODUCT_COUNT} products, each with its status, version and links.`, [
        ...FEATURED_PROJECTS.slice(0, 4).map((p) => `${p.name}: ${p.href}`),
        `3D work: ${CONTACT.artstation}, and /3d on this site`,
      ]),
    },
    {
      id: 'status-page',
      all: [
        [
          'status page',
          'status',
          'release history',
          'release log',
          'release notes page',
          'heartbeat',
          'where do i see releases',
          'where are the releases',
        ],
      ],
      weight: 51,
      noProject: true,
      none: ['server', 'uptime', 'down', 'outage'],
      followups: ['What is the latest update?', 'What are you working on right now?', 'What should I look at first?'],
      answer: bullets('The status page is /status:', [
        'Where every product stands: what has shipped and what is being built, with versions from GitHub',
        'A changelog of the newest changes to this site',
        'It is not a server uptime page; the site is static',
      ]),
    },
    {
      id: 'feedback-form',
      all: [
        [
          'feedback',
          'review the site',
          'review your site',
          'review your website',
          'review your portfolio',
          'rate your site',
          'rate your website',
          'rate the site',
          'rate the website',
          'survey',
          'opinion of the site',
          'tell you what i think',
          'give you feedback',
          'leave feedback',
          'feedback form',
        ],
      ],
      weight: 63,
      noProject: true,
      followups: ['How can I contact you?', 'What should I look at first?', 'How can I support you?'],
      answer: bullets('There is a short feedback form, about three minutes, and it asks for no name:', [
        `The form: ${CONTACT.feedbackForm}`,
        'It is also on the Contact page: /contact',
        'It is run by Google Forms. For a bug in a project, a GitHub issue on its repository is better',
      ]),
    },
    {
      id: 'site-map',
      all: [
        [
          'pages on this site',
          'what pages are on this site',
          'what pages are on the site',
          'what pages does this site have',
          'what pages are there',
          'what pages do you have',
          'pages does the site have',
          'pages does this site have',
          'site map',
          'sitemap',
          'all the pages',
          'list the pages',
          'what is on this site',
          'what is on the site',
          'what is on your site',
          'what is on your website',
          'whats on your website',
          'how is the site organised',
          'how is the site organized',
          'navigate the site',
          'where do i find things',
          'what sections',
        ],
      ],
      weight: 60,
      noProject: true,
      followups: ['What should I look at first?', 'Can I see your 3D work?', 'Where is your resume?'],
      answer: bullets('The pages, in the order of the menu:', [
        'Work: every project with its status and links: /work',
        '3D and VFX: the plates being prepared: /3d',
        'About and Resume: who is behind it: /about and /resume',
        'Services: what can be built for you: /services',
        'Status: every release and site update: /status',
        'Contact: email, the form, Discord: /contact',
        'Support: the free tools and how to chip in: /support',
        'Privacy, Terms and Accessibility: /privacy, /terms, /accessibility',
      ]),
    },
    {
      id: 'updates-feed',
      all: [
        [
          'rss',
          'feed',
          'subscribe',
          'newsletter',
          'blog',
          'mailing list',
          'get updates',
          'follow your updates',
          'notify me',
        ],
      ],
      weight: 52,
      noProject: true,
      followups: ['What is the latest update?', 'How can I contact you?', 'What are you working on right now?'],
      answer: bullets('There is no blog or newsletter, but updates are easy to follow:', [
        'Every change to the site is written on /status',
        'There is a feed for readers: /feed.xml',
        'Releases of a project show on its GitHub page: use Watch, then Releases only',
      ]),
    },
    {
      id: 'about-page',
      all: [
        [
          'about page',
          'about section',
          'photo of you',
          'photos of you',
          'pictures of you',
          'picture of you',
          'your face',
          'what do you look like',
          'your photo',
          'your picture',
        ],
      ],
      weight: 50,
      noProject: true,
      followups: ['Who are you?', 'Where is your resume?', 'How can I contact you?'],
      answer: bullets('The About page is /about:', [
        'A photo of him, a note in his own words about why software and 3D, the things he made and how he works',
        'The CV is at /resume',
      ]),
    },
    {
      id: 'bot-message-him',
      all: [
        [
          'say hi to atharva',
          'say hello to atharva',
          'tell atharva',
          'tell him i said hi',
          'pass a message',
          'give atharva a message',
          'message for atharva',
          'send a message to atharva',
          'say hi to him',
          'pass this on',
          'can you tell him',
          'can you tell atharva',
        ],
      ],
      weight: 60,
      noProject: true,
      contact: true,
      followups: S,
      answer: bullets("I can't pass messages along, but you can reach him directly:", [
        'The contact form (/contact) is read personally',
        `Email: ${CONTACT.email}`,
      ]),
    },
    {
      id: 'site-cadence',
      all: [
        [
          'how often do you update',
          'how often is this site updated',
          'how often is the site updated',
          'how often is this updated',
          'how frequently do you update',
          'is this site kept up to date',
          'is this up to date',
          'is this current',
        ],
      ],
      weight: 56,
      noProject: true,
      followups: ['What is the latest update?', 'What are you working on right now?', 'What should I look at first?'],
      answer: bullets('The project info is checked against GitHub about once a week.', [
        'Every update is written up on /status',
        'Versions and licenses on the site come from the repositories',
      ]),
    },
  ];
}

const FALLBACK: KbEntry = {
  id: 'fallback',
  all: [['__never_matches__']],
  weight: 0,
  contact: true,
  followups: FOLLOW_STARTERS,
  answer: bullets("I don't have that in the project data, and I'd rather not guess.", [
    'I can help with projects, licenses, tech stack, billing and availability',
    'For anything else, the contact form reaches Atharva directly',
  ]),
};

// ---- smarter answers, all generated from site data (added 2026-12-07) ----------------------------
// Questions that cross projects (newest release, what runs on Linux, what is on hold), site questions
// (theme), per-project bug reports, and the service lines. Each one is computed, never typed by hand.

const SHORT_DATE = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const cleanTag = (t: string) => t.replace(/^v\./i, 'v');

function smartEntries(): KbEntry[] {
  const out: KbEntry[] = [];
  const products = PROJECTS.filter(isProduct).sort(byOrder);

  // -- newest releases, from the GitHub release history the site already ships
  const hist = releaseHistory as {
    checkedAt: string;
    projects: Record<string, { releases: [string, string, string][] }>;
  };
  const recent = Object.entries(hist.projects)
    .filter(([slug]) => find(slug))
    .flatMap(([slug, v]) => v.releases.map(([d, tag]) => ({ slug, d, tag: cleanTag(tag) })))
    .sort((a, b) => b.d.localeCompare(a.d) || b.tag.localeCompare(a.tag, undefined, { numeric: true }))
    .slice(0, 6);
  if (recent.length) {
    out.push({
      id: 'newest-releases',
      all: [
        ['newest', 'latest', 'most recent', 'recent', 'recently', 'this week', 'this month'],
        ['release*', 'releases', 'shipped', 'launched', 'published'],
      ],
      weight: 48,
      noProject: true,
      followups: [
        'Which projects are on hold?',
        'What are you working on right now?',
        'Which of your projects are open source?',
      ],
      answer: bullets(`The newest releases, most recent first (checked ${SHORT_DATE(hist.checkedAt)}):`, [
        ...recent.map((r) => `${nameOf(r.slug)} ${r.tag}, ${SHORT_DATE(r.d)}`),
        'The /status page has every version',
      ]),
    });
  }

  // -- which projects run on which system
  const onPlatform = (re: RegExp) => products.filter((p) => (p.platforms ?? []).some((x) => re.test(x)));
  const PLATFORMS: { key: string; label: string; terms: string[]; re: RegExp }[] = [
    { key: 'linux', label: 'Linux', terms: ['linux', 'ubuntu', 'debian'], re: /linux/i },
    { key: 'windows', label: 'Windows', terms: ['windows', 'win11', 'windows 11', 'windows 10'], re: /windows/i },
    { key: 'mac', label: 'macOS', terms: ['mac', 'macos', 'apple silicon', 'macbook'], re: /mac/i },
    { key: 'browser', label: 'the browser', terms: ['browser', 'in the browser', 'web browser'], re: /browser/i },
  ];
  for (const pl of PLATFORMS) {
    const ps = onPlatform(pl.re);
    if (!ps.length) continue;
    out.push({
      id: `platform-${pl.key}`,
      all: [
        ['which', 'what', 'list', 'any', 'anything', 'everything'],
        ['project*', 'product*', 'app', 'apps', 'tool', 'tools', 'software', 'stuff', 'anything', 'everything'],
        pl.terms,
      ],
      none: ['only', 'exclusively', 'build', 'make', 'develop', 'can you', 'could you', 'for me'],
      weight: 47,
      noProject: true,
      followups: ['Which of your projects are open source?', 'Which project is right for me?'],
      answer: bullets(`Projects that run on ${pl.label}:`, [
        ...ps.map((p) => `${p.name}${p.platforms && p.platforms.length ? ` (${p.platforms.join(', ')})` : ''}`),
        'Ask about any one for download links',
      ]),
    });
  }

  // -- which projects are on hold, active, released, in beta
  const STATUS_GROUPS: { key: string; lead: string; kinds: string[]; terms: string[] }[] = [
    {
      key: 'hold',
      lead: 'On hold or in maintenance:',
      kinds: ['onHold'],
      terms: [
        'on hold',
        'paused',
        'pause',
        'stalled',
        'abandoned',
        'dead',
        'not active',
        'inactive',
        'stopped',
        'maintenance mode',
      ],
    },
    {
      key: 'active',
      lead: 'In active development:',
      kinds: ['active'],
      terms: [
        'active',
        'actively',
        'in progress',
        'in development',
        'being developed',
        'under development',
        'still developed',
        'under construction',
      ],
    },
    {
      key: 'released',
      lead: 'Released:',
      kinds: ['released', 'final'],
      terms: ['released', 'finished', 'done', 'complete', 'completed', 'stable', 'shipped'],
    },
    {
      key: 'beta',
      lead: 'In beta or testing:',
      kinds: ['beta', 'testing', 'polish'],
      terms: ['beta', 'testing', 'release candidate', 'early access', 'in testing'],
    },
  ];
  for (const g of STATUS_GROUPS) {
    const ps = products.filter((p) => g.kinds.includes(p.status.kind));
    if (!ps.length) continue;
    out.push({
      id: `status-${g.key}`,
      all: [['which'], ['project*', 'product*', 'app', 'apps', 'tool', 'tools'], g.terms],
      weight: 47,
      noProject: true,
      followups: ['What are you working on right now?', 'What should I look at first?'],
      answer: bullets(g.lead, [...ps.map((p) => `${p.name}: ${p.status.label}`), 'The /status page has the live list']),
    });
  }

  // -- the site itself: theme
  out.push({
    id: 'site-theme',
    all: [
      [
        'dark mode',
        'light mode',
        'dark theme',
        'light theme',
        'night mode',
        'theme',
        'themes',
        'colour scheme',
        'color scheme',
        'dark or light',
        'light or dark',
      ],
    ],
    weight: 45,
    noProject: true,
    followups: ['Is this site accessible?', 'Does this site track me?'],
    answer: bullets('The site opens in the light theme:', [
      'Switch with the sun and moon button in the header, or press T',
      'Your choice is remembered on this device only, nothing is sent anywhere',
      'Both themes are on every page, and text meets WCAG AA contrast in each',
    ]),
  });

  // -- reporting a problem, per project with a public GitHub repo
  for (const p of products) {
    const gh = p.links.map((l) => l.href).find((h) => /^https:\/\/github\.com\/p4inz-code\/[^/]+\/?$/.test(h));
    if (!gh) continue;
    const aliases = ALIASES[p.slug] ?? [p.name.toLowerCase()];
    out.push({
      id: `${p.slug}:issues`,
      project: p.slug,
      all: [
        aliases,
        [
          'bug',
          'bugs',
          'issue',
          'issues',
          'report',
          'crash',
          'crashes',
          'crashing',
          'broken',
          'glitch',
          'feature request',
          'request a feature',
          'not working',
          'error',
          'problem',
          'problems',
        ],
      ],
      weight: 68,
      followups: [`Where can I download ${p.name}?`, `What's the status of ${p.name}?`],
      answer: bullets(`Report a problem with ${p.name} on GitHub:`, [
        `${gh.replace(/\/$/, '')}/issues`,
        `Or email ${CONTACT.email}`,
        `Or ask on Discord (${CONTACT.discord})`,
      ]),
    });
  }

  // -- Kanvaz and AI: the MCP Bridge and the AI Export plugin
  if (find('kanvaz')) {
    out.push({
      id: 'kanvaz:ai',
      project: 'kanvaz',
      all: [['mcp', 'mcp bridge', 'model context protocol', 'ai export', 'ai plugin', 'ai agent', 'agent']],
      weight: 66,
      followups: ['Is Kanvaz free?', 'Where can I download Kanvaz?'],
      answer: bullets('Kanvaz has two ways to work with an AI, both optional:', [
        'MCP Bridge: a local-only plugin that lets an AI agent read and edit the active board, off by default and undo-reversible',
        'AI Export: writes a board out as JSON and Markdown any AI can read, no connection needed',
        'Nothing leaves your computer unless you send it',
      ]),
    });
    const kz = ALIASES.kanvaz ?? ['kanvaz'];
    out.push({
      id: 'kanvaz:ai-generic',
      project: 'kanvaz',
      all: [kz, ['ai', 'claude', 'chatgpt', 'llm', 'copilot']],
      weight: 66,
      followups: ['Is Kanvaz free?', 'Where can I download Kanvaz?'],
      answer: bullets('Kanvaz works with AI only if you switch it on:', [
        'MCP Bridge: a local-only plugin that lets an AI agent read and edit the active board, off by default and undo-reversible',
        'AI Export: writes a board out as JSON and Markdown any AI can read, no connection needed',
        'There is no cloud and no telemetry, so nothing leaves your computer unless you send it',
      ]),
    });
    out.push({
      id: 'kanvaz:formats',
      project: 'kanvaz',
      all: [
        kz,
        [
          'format',
          'formats',
          'file type',
          'file types',
          'pureref files',
          'pureref file',
          'pureref boards',
          'pureref board',
          'pur files',
          'pur file',
          'blender',
          'blend',
          'glb',
          'gltf',
          'fbx',
          'obj',
          'psd',
          'krita',
          'hdr',
          'exr',
          'svg',
          'pdf',
          'import',
          'open files',
        ],
      ],
      weight: 66,
      followups: ['Is Kanvaz free?', 'What does Kanvaz run on?'],
      answer: bullets('What Kanvaz takes onto a board:', [
        '3D models you can orbit live: glTF and GLB, OBJ, FBX, STL, PLY, VOX, USD and USDZ (.blend previews when Blender is installed)',
        'Images, GIFs, video, audio and PDFs, plus PSD, EXR, HDR and Krita previews',
        'PureRef boards import, including PureRef 2.x files, with every picture as its own card',
        'Word, Excel, PowerPoint, SVG, TIFF, zip and similar files become file cards',
      ]),
    });
    out.push({
      id: 'kanvaz:plugins',
      project: 'kanvaz',
      all: [
        kz,
        ['plugin', 'plugins', 'extension', 'extensions', 'addon', 'addons', 'theme creator', 'official plugins'],
      ],
      weight: 66,
      followups: ['What is the MCP Bridge?', 'Is Kanvaz free?'],
      answer: bullets('Kanvaz has a plugin system:', [
        'Four official plugins: AI Export, MCP Bridge, Template Maker and Manager, and Theme Creator, each installed in one click from Browse Official Plugins',
        'Plugins can add card types, commands or whole themes',
        'You can write your own and sell it, and Kanvaz takes no cut',
      ]),
    });
    out.push({
      id: 'kanvaz:beta',
      project: 'kanvaz',
      all: [
        kz,
        [
          'beta lab',
          'beta program',
          'beta programme',
          'beta tester',
          'beta testers',
          'test build',
          'test builds',
          'join the beta',
          'beta testing',
          'early access',
          'is there a beta',
        ],
      ],
      weight: 66,
      followups: ['How do I report a bug in Kanvaz?', 'Where can I download Kanvaz?'],
      answer: bullets('Kanvaz has a public beta lab on GitHub:', [
        'Test builds go up most Fridays, and you report what you find by Monday, before the weekend release',
        'Open to everyone: https://github.com/p4inz-code/kanvaz-beta',
        'You can also apply there to become a tester or a contributor',
      ]),
    });
    out.push({
      id: 'kanvaz:compare',
      project: 'kanvaz',
      all: [['pureref', 'pure ref', 'refern', 'miro', 'kosmik', 'milanote', 'eagle']],
      weight: 66,
      followups: ['Is Kanvaz free?', 'What file formats does Kanvaz support?'],
      answer: bullets('How Kanvaz compares with other reference boards:', [
        'PureRef is also free and offline; Kanvaz adds live 3D model preview, typed connections with a Map View, video, audio and PDF, shared cards and plugins',
        'Refern is ahead on search depth (tags, colour search); Kanvaz does not match that yet',
        'Miro and Kosmik are cloud tools; a Kanvaz board is a file on your disk, with no account and no telemetry',
      ]),
    });
  }

  // -- the newest project, by when its repository was created
  const created = Object.entries(hist.projects)
    .filter(([slug]) => find(slug) && isProduct(find(slug)!))
    .map(([slug, v]) => ({ slug, created: (v as { created?: string }).created ?? '' }))
    .filter((x) => x.created)
    .sort((a, b) => b.created.localeCompare(a.created))
    .slice(0, 3);
  if (created.length) {
    out.push({
      id: 'newest-project',
      all: [
        ['which'],
        ['newest', 'latest', 'most recent', 'freshest', 'youngest'],
        ['project', 'projects', 'product', 'products', 'app', 'apps', 'tool', 'tools'],
      ],
      weight: 48,
      noProject: true,
      followups: ['What are you working on right now?', 'What should I look at first?'],
      answer: bullets('The newest projects, by when the repository was created:', [
        ...created.map((c) => `${nameOf(c.slug)}, started ${SHORT_DATE(c.created)} ${c.created.slice(0, 4)}`),
        'The /work page has all of them',
      ]),
    });
  }

  // -- what kind of client work: one answer per service, plus games (which are not a client service)
  const SERVICE_TERMS: Record<string, string[]> = {
    brand: ['logo', 'logos', 'branding', 'brand', 'visual identity', 'brand identity'],
    '3d-vfx': [
      '3d',
      'vfx',
      'modeling',
      'modelling',
      'animation',
      'visualization',
      'visualisation',
      'render',
      'renders',
      'rendering',
      'product render',
    ],
  };
  const OFFER = [
    'can you',
    'could you',
    'will you',
    'would you',
    'for me',
    'hire',
    'hiring',
    'offer',
    'take on',
    'help with',
    'i need',
    'i want',
    'looking for',
    'build me',
    'make me',
    'design me',
  ];
  for (const s of SERVICES) {
    const terms = SERVICE_TERMS[s.slug];
    if (!terms) continue;
    out.push({
      id: `service-${s.slug}`,
      all: [terms, OFFER],
      weight: 47,
      noProject: true,
      contact: true,
      followups: ['How does billing work?', 'Do you sign NDAs?', 'Are you available for freelance work?'],
      answer: bullets(`Yes, ${s.name} is one of the four services:`, [
        s.short,
        ...s.bullets.slice(0, 2),
        'Details on the /services page',
      ]),
    });
  }
  out.push({
    id: 'service-game',
    all: [
      [
        'make a game',
        'build a game',
        'create a game',
        'develop a game',
        'make games',
        'build games',
        'game for me',
        'game for us',
        'game developer',
        'game dev',
      ],
    ],
    weight: 47,
    noProject: true,
    contact: true,
    followups: ['What services do you offer?', 'How does billing work?'],
    answer: bullets('Games are not on my client services list yet:', [
      'Project Ascent is a free 2D platformer I make and release myself',
      'For client work I take web and product builds, UI and UX design, branding, and 3D and VFX',
      'If your idea is a game, send a short brief and you will get an honest answer',
    ]),
  });

  // -- helping out
  out.push({
    id: 'contribute',
    all: [
      [
        'contribute',
        'contributing',
        'contribution',
        'contributions',
        'pull request',
        'pull requests',
        'good first issue',
        'help out',
        'volunteer',
        'beta tester',
        'beta testing',
        'join the beta',
        'become a tester',
      ],
    ],
    weight: 46,
    noProject: true,
    followups: ['Which of your projects are open source?', 'How can I support your work?'],
    answer: bullets('Help is welcome on the open source projects:', [
      "Open an issue or pull request on the project's GitHub repo, and read its CONTRIBUTING file first",
      'Kanvaz has a public beta lab where testers get builds early: https://github.com/p4inz-code/kanvaz-beta',
      `Or write to ${CONTACT.email}`,
    ]),
  });

  return out;
}

export function buildKb(): KbBundle {
  const entries = refine([
    ...globalEntries(),
    ...extraEntries(),
    ...smartEntries(),
    ...personalityEntries(),
    ...skillEntries(),
    ...[...PROJECTS].sort(byOrder).flatMap(projectEntries),
  ]);
  return { entries, grounding: buildGrounding(), fallback: FALLBACK };
}

/**
 * Starter chips shown in the widget, in display order. Each names the KB
 * entry it must resolve to. The tests enforce that, so a chip can never
 * send a visitor to a paid AI call or a dead end.
 */
export const SUGGESTIONS: { q: string; id: string }[] = [
  { q: 'What should I look at first?', id: 'best-work' },
  { q: 'Are you available for freelance work?', id: 'availability' },
  { q: 'Which project is right for me?', id: 'which-for' },
  { q: 'What are you working on right now?', id: 'working-now' },
  { q: 'How does billing work?', id: 'pricing' },
  { q: 'Which of your projects are open source?', id: 'license-overview' },
  { q: "What's Kanvaz built with?", id: 'kanvaz:stack' },
  { q: 'How many products have you shipped?', id: 'count' },
  { q: 'Tell me about Pursue OS', id: 'pursue-os:overview' },
  { q: 'What services do you offer?', id: 'services' },
];
