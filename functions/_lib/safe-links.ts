// The AI tier writes free text, and the widget turns every web address in it into a link. A model can be talked into
// inventing an address, so any link in an AI answer must be one this site really uses; every other address is removed.
// Answers from the knowledge base are written from the site's own data and are not filtered.

const RULES: Array<[RegExp, RegExp | null]> = [
  [/^(www\.)?atharvapatil\.tech$/i, null],
  [/^github\.com$/i, /^\/p4inz-code(\/|$)/i],
  [/^p4inz-code\.github\.io$/i, null],
  [/^p4inz-code\.itch\.io$/i, null],
  [/^discord\.gg$/i, /^\/8UKt8s5FbW$/],
  [/^(www\.)?instagram\.com$/i, /^\/p4inzinteractivelabs\/?$/i],
  [/^(www\.)?linkedin\.com$/i, /^\/in\/p4inz\/?$/i],
  [/^(www\.)?artstation\.com$/i, /^\/atharva_patil_cg\/?$/i],
  [/^buymeacoffee\.com$/i, /^\/p4inz\/?$/i],
  [/^docs\.google\.com$/i, /^\/forms\/d\/e\/1FAIpQLScInFBDk9QQnzrRgV1KXtYG0QgQFQcUj_WAlJuZMEn1B95UXw\/viewform$/],
  [/^(www\.)?anifx-fest\.com$/i, null],
  [/^(www\.)?kalasadhana-navimumbai\.in$/i, null],
  [/^(www\.)?npmjs\.com$/i, /^\/package\/(veris-cli|@p4inz-code\/[\w-]+)\/?$/i],
];

export function allowedUrl(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
  if (u.username || u.password) return false; // https://atharvapatil.tech@evil.example/ is a different host
  return RULES.some(([host, path]) => host.test(u.hostname) && (!path || path.test(u.pathname)));
}

export function stripUnknownLinks(text: string): string {
  return text
    .replace(/\b(?:javascript|data|vbscript):[^\s)]*/gi, '') // never a script address, linked or not
    .replace(/https?:\/\/[^\s)]+[^\s).,]/gi, (u) => (allowedUrl(u) ? u : ''))
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/[ \t]+$/gm, '');
}
