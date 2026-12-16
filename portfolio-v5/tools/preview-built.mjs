// Shows the built site (dist/) on this computer with the live security headers, and runs the real chat function
// against the built knowledge base. There is no AI and no email here, so the contact form answers
// "not configured" and the page falls back to the mail app, as it would if the server could not send.
//   npm run build && node tools/preview-built.mjs     then open http://127.0.0.1:4350
import http from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync, existsSync, statSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const port = Number(process.env.PORT || 4350);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf', '.md': 'text/markdown; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const csp = /Content-Security-Policy: (.*)/.exec(readFileSync(join(dist, '_headers'), 'utf8'))[1].trim();

const { buildSync } = createRequire(import.meta.url)('esbuild');
const out = join(mkdtempSync(join(tmpdir(), 'preview-chat-')), 'chat.mjs');
writeFileSync(out, buildSync({ entryPoints: [join(root, '..', 'functions', 'api', 'chat.ts')], bundle: true, format: 'esm', platform: 'neutral', write: false }).outputFiles[0].text);
const { onRequestPost } = await import(pathToFileURL(out).href);
// the function reads its knowledge base from the site it runs on
globalThis.fetch = async (input) => {
  const file = join(dist, new URL(String(input)).pathname);
  return existsSync(file) ? new Response(readFileSync(file)) : new Response('not found', { status: 404 });
};

const send = (res, code, type, body) => { res.writeHead(code, { 'content-type': type, 'content-security-policy': csp, 'cache-control': 'no-store' }); res.end(body); };
http.createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.method === 'POST' && path === '/api/chat') {
    let body = '';
    for await (const chunk of req) body += chunk;
    const reply = await onRequestPost({ request: new Request('https://atharvapatil.tech/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body }), env: {} });
    return send(res, reply.status, 'application/json', await reply.text());
  }
  if (path === '/api/contact') return send(res, 503, 'application/json', '{"ok":false,"reason":"not_configured"}');
  let file = join(dist, path);
  if (!file.startsWith(dist)) return send(res, 403, 'text/plain', 'no');
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  const found = existsSync(file);
  if (!found) file = join(dist, '404.html');
  send(res, found ? 200 : 404, types[extname(file)] || 'application/octet-stream', readFileSync(file));
}).listen(port, '127.0.0.1', () => console.log(`Built site: http://127.0.0.1:${port}`));
