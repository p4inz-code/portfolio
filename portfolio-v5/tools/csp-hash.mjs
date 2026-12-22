// Runs after `astro build`. Every inline script the pages carry is hashed (SHA-256), and the hashes are written into the
// script-src of dist/_headers. Browsers that understand hashes then run only those exact scripts and ignore 'unsafe-inline',
// so a script injected into a page would not run. 'unsafe-inline' stays only for very old browsers, which ignore hashes.
// Data blocks (JSON, JSON-LD) are not run by the browser and need no hash.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const RUNS = /^(|module|text\/javascript|application\/javascript)$/i;
const hashes = new Set();
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (n.endsWith('.html')) {
      const html = readFileSync(p, 'utf8');
      for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const attrs = m[1];
        if (/\bsrc\s*=/.test(attrs)) continue;
        const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [, ''])[1];
        if (!RUNS.test(type) || !m[2].trim()) continue;
        hashes.add(`'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
      }
    }
  }
};
walk(dist);
const file = join(dist, '_headers');
const before = readFileSync(file, 'utf8');
// only the real header line, never the comments above it that mention script-src
const lines = before.split('\n');
const at = lines.findIndex((l) => /^\s+Content-Security-Policy:/.test(l));
if (at < 0 || !/script-src [^;]*'unsafe-inline'/.test(lines[at]))
  throw new Error("csp-hash: no Content-Security-Policy with script-src 'unsafe-inline' in dist/_headers");
if (lines[at].includes("'sha256-"))
  throw new Error('csp-hash: the policy already has hashes; dist/_headers was not rebuilt');
lines[at] = lines[at].replace(
  /(script-src [^;]*?)'unsafe-inline'/,
  (_, head) => `${head}'unsafe-inline' ${[...hashes].sort().join(' ')}`,
);
writeFileSync(file, lines.join('\n'));
const csp = lines[at].replace(/^\s+Content-Security-Policy: /, '');
// Cloudflare refuses header values much past 2,000 characters; stop well before that instead of shipping a broken policy
if (csp.length > 1900) throw new Error(`csp-hash: the policy is ${csp.length} characters, too long for Cloudflare`);
console.log(`csp-hash: ${hashes.size} inline scripts hashed, policy ${csp.length} characters`);
