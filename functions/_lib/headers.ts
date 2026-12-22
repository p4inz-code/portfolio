/**
 * Headers for every answer the API functions give. Cloudflare's _headers file only covers the static pages, not Functions, so
 * the security headers the pages have are set here too: never cached, never sniffed as another type, never framed, and a
 * policy that lets a JSON answer load nothing at all if a browser ever opens it as a page.
 */
export const API_HEADERS: Record<string, string> = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "content-security-policy":
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  "referrer-policy": "no-referrer",
  "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
  "cross-origin-resource-policy": "same-origin",
  "x-frame-options": "DENY",
};
