import { getImage } from 'astro:assets';
import { resolveCatalogImage } from './assets-images';
import { publicAssetUrl, usesRemotePublicAssets } from './public-asset-url';

/**
 * Build-time image URL for `<img src>`, React islands, and CSS.
 * Production: direct WebP URL on `assets.bridgewares.com` (or `PUBLIC_ASSETS_BASE_URL`).
 * Development: optimized path under `/_astro/` via local assets.
 */
export async function getCatalogImageUrl(
  catalogPath: string | null | undefined,
  _width: number
): Promise<string | undefined> {
  if (!catalogPath) return undefined;
  if (!catalogPath.startsWith('/images/')) {
    return catalogPath;
  }
  if (usesRemotePublicAssets()) {
    return publicAssetUrl(catalogPath);
  }
  const src = resolveCatalogImage(catalogPath);
  if (!src) return catalogPath;
  const { src: url } = await getImage({ src, width: _width, format: 'webp' });
  return url;
}

function joinOriginAndPath(origin: string, pathname: string): string {
  const base = origin.replace(/\/$/, '');
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${path}`;
}

export async function getCatalogImageAbsoluteUrl(
  catalogPath: string | null | undefined,
  width: number,
  site: { href: string } | undefined
): Promise<string | undefined> {
  if (!catalogPath) return undefined;
  if (usesRemotePublicAssets()) {
    return publicAssetUrl(catalogPath);
  }
  const path = await getCatalogImageUrl(catalogPath, width);
  if (!path) return undefined;
  const base = site?.href ?? 'https://bridgewares.com/';
  return joinOriginAndPath(base, path);
}
