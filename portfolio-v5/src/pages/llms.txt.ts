/**
 * /llms.txt: a short index for AI tools. The words around the list are kept in
 * src/data/llms-head.txt and llms-tail.txt; the project list is built from projects.ts,
 * so it cannot go stale.
 */
import type { APIRoute } from 'astro';
import head from '../data/llms-head.txt?raw';
import tail from '../data/llms-tail.txt?raw';
import { PROJECTS, SHELVES } from '../data/projects';
import { projectFacts } from '../lib/machine-docs.ts';

const products = SHELVES.map((shelf) => [
  `## ${shelf}`,
  '',
  ...PROJECTS.filter((p) => p.shelf === shelf).sort((a, b) => a.order - b.order).map((p) => {
    const f = projectFacts(p);
    return `- [${p.name}](${f.portfolioPage}): ${p.description} Status: ${p.status.label}.${p.license ? ` License: ${p.license}.` : ''}${f.portfolioPage !== f.pageUrl ? ` Site or code: ${f.pageUrl}.` : ''}`;
  }),
  '',
].join('\n')).join('\n');

export const GET: APIRoute = () => new Response(`${head}${products}\n${tail}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
