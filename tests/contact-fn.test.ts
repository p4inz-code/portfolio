// End-to-end tests for functions/api/contact.ts: the real function is bundled with esbuild and driven with a mocked fetch.
// Nothing is sent anywhere: Turnstile and the mail service are both stand-ins.
// Run: node --test tests/
import { test, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { buildSync } = require('../portfolio-v5/node_modules/esbuild');
type Handler = (ctx: { request: Request; env: Record<string, unknown> }) => Promise<Response>;
let onRequestPost: Handler;
const realFetch = globalThis.fetch;
let sent: any[] = [];

before(async () => {
  const out = join(mkdtempSync(join(tmpdir(), 'contactfn-')), 'contact.mjs');
  const res = buildSync({ entryPoints: [fileURLToPath(new URL('../functions/api/contact.ts', import.meta.url))], bundle: true, format: 'esm', platform: 'neutral', write: false });
  writeFileSync(out, res.outputFiles[0].text);
  ({ onRequestPost } = await import(pathToFileURL(out).href));
});
afterEach(() => {
  globalThis.fetch = realFetch;
  sent = [];
});

// turnstile: 'ok' | 'wrong-host' | 'down'; mail: 'ok' | 'down'
function stubs(turnstile = 'ok', mail = 'ok') {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.includes('turnstile')) {
      if (turnstile === 'down') throw new Error('network');
      return new Response(JSON.stringify({ success: true, hostname: turnstile === 'ok' ? 'atharvapatil.tech' : 'evil.example' }));
    }
    if (url.includes('resend')) {
      if (mail === 'down') throw new Error('network');
      sent.push(JSON.parse(String(init?.body)));
      return new Response('{}', { status: 200 });
    }
    return new Response('not found', { status: 404 });
  }) as typeof fetch;
}
const good = { name: 'Asha', email: 'asha@example.com', message: 'Hello, can we talk about a website?', turnstileToken: 'tok' };
function post(body: unknown, env: Record<string, unknown> = {}, origin: string | null = 'https://atharvapatil.tech') {
  const headers: Record<string, string> = { 'content-type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' };
  if (origin) headers.Origin = origin;
  return onRequestPost({ request: new Request('https://atharvapatil.tech/api/contact', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) }), env });
}
const ready = { RESEND_API_KEY: 'test-key', TURNSTILE_SECRET_KEY: 'test-secret' };

test('JSON that is not an object, broken JSON and missing fields are refused with a 400', async () => {
  stubs();
  for (const raw of ['null', '[]', '12', '"text"', 'nope']) assert.equal((await post(raw, ready)).status, 400, raw);
  assert.equal((await post({ ...good, email: 'not an address' }, ready)).status, 400);
  assert.equal((await post({ ...good, message: '' }, ready)).status, 400);
  assert.equal(sent.length, 0);
});

test('a filled hidden field gets a quiet yes and nothing is sent', async () => {
  stubs();
  const res = await post({ ...good, hp: 'bot' }, ready);
  assert.equal(res.status, 200);
  assert.equal(sent.length, 0);
});

test('a post from another site is refused', async () => {
  stubs();
  assert.equal((await post(good, ready, 'https://evil.example')).status, 403);
  assert.equal(sent.length, 0);
});

test('the bot check fails closed: unreachable means no mail, a wrong host means no mail, no token means no mail', async () => {
  stubs('down');
  const down = await post(good, ready);
  assert.equal(down.status, 503);
  assert.equal((await down.json()).reason, 'bot_check_unavailable');
  stubs('wrong-host');
  assert.equal((await post(good, ready)).status, 403);
  stubs();
  assert.equal((await post({ ...good, turnstileToken: '' }, ready)).status, 400);
  assert.equal(sent.length, 0);
});

test('line breaks in the name cannot reach the mail headers, and replies go to the sender', async () => {
  stubs();
  const res = await post({ ...good, name: 'Asha\r\nBcc: someone@example.com' }, ready);
  assert.equal(res.status, 200);
  assert.equal(sent.length, 1);
  assert.doesNotMatch(sent[0].subject, /[\r\n]/);
  assert.equal(sent[0].reply_to, 'asha@example.com');
  assert.doesNotMatch(sent[0].subject, /[\u2013\u2014]/, 'no long dash in the subject');
});

test('a mail service that cannot be reached gives a clean 502, not a crash', async () => {
  stubs('ok', 'down');
  const res = await post(good, ready);
  assert.equal(res.status, 502);
  assert.equal((await res.json()).reason, 'send_failed');
});

test('every contact answer carries the API security headers', async () => {
  stubs();
  for (const res of [await post('null', ready), await post(good, ready)]) {
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.match(res.headers.get('content-security-policy') ?? '', /default-src 'none'/);
  }
});
