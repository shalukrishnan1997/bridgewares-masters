import { Buffer } from 'node:buffer';
/**
 * Fetches product hero images from each product page HTML (og:image / twitter:image),
 * re-encodes as WebP, writes to src/assets/images/products/{category}/{subcategory}/{slug}.webp,
 * and sets each catalog product's `image` to the local path.
 *
 * Requires CATALOG_CRAWL_BASE_URL (same origin as crawl-catalog). Ensure you have rights to use sourced images.
 * Run: pnpm catalog:images
 */
import * as cheerio from 'cheerio';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const CATALOG_PATH = join(ROOT, 'src/data/catalog/catalog.generated.json');
const PUBLIC_PRODUCTS = join(ROOT, 'src/assets/images/products');
const BASE = (process.env.CATALOG_CRAWL_BASE_URL || '').replace(/\/$/, '');
if (!BASE) {
  console.error(
    'Missing CATALOG_CRAWL_BASE_URL. Set it to the catalog site origin (no trailing slash).'
  );
  process.exit(1);
}

const UA = 'BridgewaresCatalogBot/1.0 (+https://bridgewares.com)';

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function extractOgImage(html) {
  const $ = cheerio.load(html);
  const og =
    $('meta[property="og:image"]').attr('content')?.trim() ||
    $('meta[name="twitter:image"]').attr('content')?.trim() ||
    '';
  return og || null;
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.text();
}

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length) throw new Error('empty body');
  return buf;
}

async function processImage(buffer) {
  return sharp(buffer)
    .rotate()
    .resize({ width: 960, withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toBuffer();
}

async function main() {
  const raw = await readFile(CATALOG_PATH, 'utf8');
  const catalog = JSON.parse(raw);

  const failures = [];
  let ok = 0;

  for (const cat of catalog.categories) {
    for (const sub of cat.subcategories) {
      for (const p of sub.products) {
        const pagePath = `/commodities/${cat.slug}/${sub.slug}/${p.slug}`;
        const pageUrl = BASE + pagePath;
        const outDir = join(PUBLIC_PRODUCTS, cat.slug, sub.slug);
        const outPath = join(outDir, `${p.slug}.webp`);
        const publicPath = `/images/products/${cat.slug}/${sub.slug}/${p.slug}.webp`;

        try {
          const html = await fetchText(pageUrl);
          const src = extractOgImage(html);
          if (!src) {
            failures.push({ pageUrl, reason: 'no og:image' });
            continue;
          }

          const imgBuf = await fetchBuffer(src);
          const webp = await processImage(imgBuf);
          await mkdir(outDir, { recursive: true });
          await writeFile(outPath, webp);
          p.image = publicPath;
          ok += 1;
        } catch (e) {
          failures.push({ pageUrl, reason: e.message });
        }

        await sleep(130);
      }
    }
  }

  await writeFile(CATALOG_PATH, `${JSON.stringify(catalog, null, 2)}\n`);

  console.log(`Wrote ${ok} WebP files under src/assets/images/products/`);
  if (failures.length) {
    console.warn(`${failures.length} failures:`);
    for (const f of failures) console.warn(`  ${f.pageUrl} — ${f.reason}`);
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
