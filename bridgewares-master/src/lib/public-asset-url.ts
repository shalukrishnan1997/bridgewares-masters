/**
 * Catalogue and site images are served from Cloudflare R2 behind
 * https://assets.bridgewares.com (WebP). Mirror the same paths as in the repo:
 * e.g. `src/assets/images/products/...` → `https://assets.bridgewares.com/images/products/...webp`
 *
 * In development, the origin is empty so `/images/...` is served locally (public symlink).
 * Override any environment with `PUBLIC_ASSETS_BASE_URL` (no trailing slash).
 */
const DEFAULT_PRODUCTION_ORIGIN = 'https://assets.bridgewares.com';

function resolvedOrigin(): string {
  const raw = import.meta.env.PUBLIC_ASSETS_BASE_URL;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.trim().replace(/\/$/, '');
  }
  if (import.meta.env.PROD) {
    return DEFAULT_PRODUCTION_ORIGIN;
  }
  return '';
}

/** True when image URLs should point at R2 / CDN instead of the site origin. */
export function usesRemotePublicAssets(): boolean {
  return resolvedOrigin().length > 0;
}

/**
 * Turn a catalogue path (`/images/...webp`) into a full URL in production, or the same path in dev.
 */
export function publicAssetUrl(path: string): string {
  if (!path) return path;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  const base = resolvedOrigin();
  return base ? `${base}${p}` : p;
}
