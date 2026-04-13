/**
 * Turnstile widget site key (safe to expose in the browser).
 *
 * `PUBLIC_TURNSTILE_SITE_KEY` is inlined at **build** time for the React bundle. Worker [vars] in
 * wrangler.toml do not automatically reach Vite — deploy paths that skip GitHub Actions (e.g. some
 * Cloudflare Workers Builds setups) can ship a client bundle with an empty env. When unset, we use
 * the same default as wrangler.toml [vars] and CI so the quote form stays active.
 */
const DEFAULT_SITE_KEY = '0x4AAAAAAC3lAw8R6fPp5a7z';

export function getTurnstileSiteKey(): string {
  const raw = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.trim();
  }
  return DEFAULT_SITE_KEY;
}
