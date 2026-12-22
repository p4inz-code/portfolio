/**
 * Where each project lives on this site. Projects that have their own case study keep it; every other project gets a page
 * at /projects/<slug>/ built from the same data, so every product can be found, linked to and indexed here.
 * Imports carry explicit .ts extensions so `node --test` can load this file directly.
 */
import { PROJECTS, type Project } from '../data/projects.ts';

export const ownCaseStudy = (p: Project) => !p.isExternal && p.href !== '/work';
/** The address of the project's page on atharvapatil.tech. */
export const pagePath = (p: Project) => (ownCaseStudy(p) ? `${p.href.replace(/\/$/, '')}/` : `/projects/${p.slug}/`);
/** Projects that need a generated page. */
export const generated = () => PROJECTS.filter((p) => !ownCaseStudy(p));
/** The owner's five apps from the main page, in the order of its walkthrough. */
export const TOP_FIVE = ['kanvaz', 'beamdrop', 'mink', 'ascent', 'painz-browser'];
export const topFive = () => TOP_FIVE.map((slug) => PROJECTS.find((p) => p.slug === slug)!);

const LICENCES: Record<string, string> = {
  MIT: 'https://opensource.org/licenses/MIT',
  'GPL-3.0': 'https://www.gnu.org/licenses/gpl-3.0.html',
  'GPL-3.0-or-later': 'https://www.gnu.org/licenses/gpl-3.0.html',
  'Apache-2.0': 'https://www.apache.org/licenses/LICENSE-2.0',
};
export const licenceUrl = (l?: string) => (l ? LICENCES[l] : undefined);

/** Titles and descriptions written from each project's real data, for the pages that have no case study of their own. */
const SEO: Record<string, [string, string]> = {
  veris: [
    'Veris: offline CLI security scanner',
    'Veris is a deterministic, offline-first command line security scanner on npm as veris-cli. Same inputs, same findings, no network calls, no telemetry.',
  ],
  obscura: [
    'Obscura: Luau code protection for Roblox',
    'Obscura is an open-source Luau code protection toolkit for Roblox developers, built on AST transformations. MIT licensed, free, no telemetry. Version 1.0.0.',
  ],
  glint: [
    'Glint: brightness and volume tray for Windows',
    'Glint is a native Windows tray utility for per-monitor brightness and per-app volume. No Electron, sub-second cold start, MIT licensed, zero telemetry.',
  ],
  mink: [
    'MINK: a compiled language for Windows',
    'MINK is a programming language written in Rust that compiles a program to one standalone Windows .exe, with no interpreter or linker to install. Apache 2.0.',
  ],
  '3d-ref-skills': [
    '3D Ref Skills: AI skills for 3D references',
    'Nine AI skills for the reference stage of 3D work: silhouette, ortho, materials, scale and detail briefs. For Claude, Cursor, Codex and Gemini. MIT licensed.',
  ],
  'anifx-fest': [
    'AniFX Fest 2026: festival website',
    'The website for AniFX 2026, a creative festival at DY Patil Deemed to be University in Navi Mumbai, 23 to 24 October 2026: five competitions on one site.',
  ],
  kalasadhana: [
    'Kalasadhana Academy: a music academy website',
    'Production website for Kalasadhana Academy of Performing Arts in Kharghar, Navi Mumbai: courses, faculty, studio, gallery and exam resources.',
  ],
  crossport: [
    'CrossPort: verified file transfer for Windows',
    'CrossPort copies and moves files between drives on Windows, shows a dry-run plan first and verifies what landed. Free, offline, no account, Apache 2.0.',
  ],
  draft: [
    'DRAFT: a sketch workspace for MCP AI agents',
    'DRAFT is a cross-platform visual workspace that hands structured canvas context to MCP-compatible AI agents as live data. Source-available. Paused at v0.1.0.',
  ],
  'reference-engineering': [
    'Reference Engineering: methodology and library',
    'The free, MIT licensed library and methodology for Reference Engineering: collecting, organising, analysing and applying references. The basis of 3D Ref Skills.',
  ],
  'kanvaz-mini': [
    'Kanvaz Mini: always-on-top reference window',
    'Kanvaz Mini is a small, always-on-top reference window for images and GIFs, with guides, a palette, grayscale and click-through tracing. MIT, Windows and Linux.',
  ],
  outlinedesk: [
    'Outlinedesk: offline production planner',
    'Outlinedesk is an offline production planner for animation, VFX and game studios: shots, dependencies, critical path and risks. Windows and Linux, beta v1.6.0.',
  ],
  'painfree-vault': [
    'Painfree Vault: a private vault for Android',
    'Painfree Vault is a private, offline-first personal security vault for Android, made by P4inz Interactive Labs. It is paused and has no public release yet.',
  ],
  ropework: [
    'Ropework: a calm Perforce Helix Core client',
    'Ropework is a desktop client for Perforce Helix Core that shows what will happen first and can undo it. Private beta for Windows, independent of Perforce.',
  ],
  'repose-vault': [
    'Repose Vault: airgapped desktop vault',
    'Repose Vault is a free, open-source desktop vault for passwords, SSH keys and API tokens. Argon2id, XChaCha20-Poly1305, no network calls. GPLv3, Rust and Tauri.',
  ],
  textrepairo: [
    'TextRepairo: offline text fixer',
    'TextRepairo turns bad spelling, broken grammar and chat shorthand into clear English with a small AI model on your own computer. Free, open source, GPLv3.',
  ],
  velvetglass: [
    'VelvetGlass: Chrome theme and privacy shield',
    'VelvetGlass is a purple Chrome theme and Manifest V3 extension with a new tab workspace and a privacy shield that can blur sensitive text on stream. GPLv3.',
  ],
  'repo-map': [
    'repo-map: repository architecture overviews',
    'repo-map is a command line tool that scans a codebase and reports its folder tree, technology stack and summary as a dashboard, Markdown or JSON. MIT licensed.',
  ],
  skyprism: [
    'Skyprism: endless 3D survival in the browser',
    'Skyprism is a free, open-source, third person endless survival game for the browser: run across floating ruins, jump gaps, slide under bars. Early, GPLv3.',
  ],
  docflow: [
    'DocFlow: an offline PDF editor',
    'DocFlow is an offline PDF editor for viewing, annotating and editing documents on your own computer with no server. MIT licensed. Paused, no release yet.',
  ],
};
export const seoFor = (slug: string) => SEO[slug];

/** The title of a generated project page: about 60 characters. */
export function pageTitle(p: Project) {
  const t = SEO[p.slug]?.[0] ?? `${p.name}: ${p.tagline.replace(/[.\s]+$/, '')}`;
  return `${t} | Atharva Patil`;
}
/** The description of a generated project page: 120 to 160 characters. */
export function pageDescription(p: Project) {
  return SEO[p.slug]?.[1] ?? p.description.slice(0, 158);
}
