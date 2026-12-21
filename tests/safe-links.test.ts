// The AI tier may only link to addresses this site really uses (2026-12-21 audit).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedUrl, stripUnknownLinks } from '../functions/_lib/safe-links.ts';
import { buildKb } from '../portfolio-v5/src/data/chat-kb.ts';
import { CONTACT } from '../portfolio-v5/src/data/site.ts';

test('every link in the site data and the knowledge base answers is allowed', () => {
  const kb = buildKb();
  const urls = new Set<string>();
  for (const e of kb.entries) for (const u of String(e.answer).match(/https?:\/\/[^\s)]+[^\s).,]/g) || []) urls.add(u);
  for (const u of kb.grounding.match(/https?:\/\/[^\s)]+[^\s).,]/g) || []) urls.add(u);
  for (const u of Object.values(CONTACT)) if (/^https?:\/\//.test(u as string)) urls.add(u as string);
  assert.ok(urls.size > 20, 'the check looks at real links');
  const refused = [...urls].filter((u) => !allowedUrl(u));
  assert.deepEqual(refused, [], 'a link the site itself uses would be stripped from an AI answer');
});

test('an address the model made up is removed, a real one stays', () => {
  const real = stripUnknownLinks('Open https://atharvapatil.tech/work/ or https://github.com/p4inz-code/kanvaz now.');
  assert.match(real, /atharvapatil\.tech\/work/);
  assert.match(real, /github\.com\/p4inz-code\/kanvaz/);
  for (const bad of ['https://evil.example/pay', 'http://atharvapatil.tech.evil.example/', 'https://atharvapatil.tech@evil.example/', 'https://github.com/someone-else/repo', 'javascript:alert(1)'])
    assert.doesNotMatch(stripUnknownLinks(`See ${bad} please`), /evil|someone-else|javascript/, bad);
});
