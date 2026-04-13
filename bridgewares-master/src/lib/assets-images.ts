import type { ImageMetadata } from 'astro';

/**
 * Register WebP assets under `src/assets/images/` (mirrors catalogue paths `/images/...`).
 * Used in development and non-PROD builds for `astro:assets` optimization. Production
 * serves the same paths from R2 (`public-asset-url.ts` / `CatalogImage.astro`). If two files
 * map to the same catalogue path, the build keeps one resolved import (avoid duplicate keys).
 */
const catalogImageModules = {
  ...import.meta.glob<{ default: ImageMetadata }>(
    '/src/assets/images/**/*.webp',
    {
      eager: true,
      import: 'default',
    }
  ),
  ...import.meta.glob<{ default: ImageMetadata }>(
    '../assets/images/**/*.webp',
    {
      eager: true,
      import: 'default',
    }
  ),
};

const byCatalogPath = new Map<string, ImageMetadata>();

function catalogPathFromGlobKey(filepath: string): string | undefined {
  const norm = filepath.replace(/\\/g, '/');
  const marker = '/assets/images/';
  const idx = norm.indexOf(marker);
  if (idx === -1) return undefined;
  const rest = norm.slice(idx + marker.length);
  if (!rest.endsWith('.webp')) return undefined;
  return `/images/${rest}`;
}

for (const [filepath, meta] of Object.entries(catalogImageModules)) {
  const key = catalogPathFromGlobKey(filepath);
  if (key) {
    byCatalogPath.set(key, meta as unknown as ImageMetadata);
  }
}

/** Resolve a catalogue JSON path (e.g. `/images/products/rice/...webp`) to Astro image metadata. */
export function resolveCatalogImage(
  catalogPath: string
): ImageMetadata | undefined {
  return byCatalogPath.get(catalogPath);
}
