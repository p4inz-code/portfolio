// Rule lint for the demo folder: P4INZ_RULES.md rules 1, 2 and 6 as far as a script can check them.
// Run from the repository root:  node demo/lint.mjs
// It reads files only. A finding is a line to fix or to explain in the plan.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SKIP = new Set(['fonts-test', 'node_modules']);
const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    if (SKIP.has(n)) continue;
    const p = join(d, n); const s = statSync(p);
    if (s.isDirectory()) walk(p); else if (['.html', '.css', '.js'].includes(extname(n)) && !n.endsWith('palettes.js') && !n.endsWith('palettes2.js')
      // bundled chat answers: the site's own published text, including changelog history, not design
      && !n.endsWith('answers.js')) files.push(p);
  }
})(ROOT);

// file names and paths are not visible words, so a match inside one is ignored
const BANNED_WORDS = /(?<![\w/.-])(delve|crucial|seamless|robust|leverage|elevate|vibrant|testament|underscore|pivotal|showcase)(?![\w/.-])/i;
const CHECKS = [
  { id: 'R1 native select',        re: /<select\b/i },
  { id: 'R1 native range',         re: /type=["']range["']/i },
  { id: 'R1 native colour input',  re: /type=["']color["']/i },
  { id: 'R1 native check box',     re: /type=["']checkbox["']/i },
  { id: 'R1 native date or number',re: /type=["'](date|number|time)["']/i },
  { id: 'R1 browser dialog',       re: /\b(alert|confirm|prompt)\(/ },
  { id: 'R1 title hover hint',     re: /\stitle=["']/i },
  { id: 'R2 backdrop-filter',      re: /backdrop-filter/i },
  { id: 'R2 css gradient',         re: /(linear|radial|conic)-gradient/i, only: ['.css', '.html'] },
  { id: 'R2 svg gradient',         re: /<(linear|radial)Gradient/i, only: ['.js'], warn: true },
  { id: 'R2 shadow',               re: /box-shadow\s*:\s*(?!none)/i },
  { id: 'R2 text-shadow or glow',  re: /text-shadow|drop-shadow|feDropShadow/i, warn: true },
  { id: 'R2 big radius',           re: /border-radius\s*:\s*(?:\d{2,}px|999|50%)/i },
  { id: 'R2 bounce or shimmer',    re: /\b(bounce|shimmer|wiggle)\b/i, only: ['.css'] },
  { id: 'R2 emoji',                re: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u },
  { id: 'R6 em dash',              re: /—/ },
  { id: 'R6 stock word',           re: BANNED_WORDS },
];

let errors = 0, warns = 0;
for (const f of files) {
  let text = readFileSync(f, 'utf8'); const ext = extname(f);
  // the status preview quotes the published changelog word for word; quoted history is not the design
  text = text.replace(/<ol class="ledger" id="log">[\s\S]*?<\/ol>/, '<ol></ol>');
  text.split(/\r?\n/).forEach((line, i) => {
    for (const c of CHECKS) {
      if (c.only && !c.only.includes(ext)) continue;
      if (!c.re.test(line)) continue;
      // lines that describe the rules (comments, lint text) are not findings
      if (/^\s*(\/\/|\/\*|\*)/.test(line) && /rule|banned|ban/i.test(line)) continue;
      const rel = f.replace(ROOT, 'demo/');
      console.log(`${c.warn ? 'warn ' : 'FAIL '} ${c.id.padEnd(24)} ${rel}:${i + 1}  ${line.trim().slice(0, 90)}`);
      c.warn ? warns++ : errors++;
    }
  });
}
console.log(`\n${files.length} files, ${errors} failures, ${warns} warnings`);
process.exit(errors ? 1 : 0);
