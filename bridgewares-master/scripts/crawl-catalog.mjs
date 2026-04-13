/**
 * BFS crawl of /commodities/* on a configurable catalog origin to build catalog.generated.json + manifest.
 * Set CATALOG_CRAWL_BASE_URL (no trailing slash), e.g. in .env loaded by your shell.
 * Run: node scripts/crawl-catalog.mjs
 */
import * as cheerio from 'cheerio';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'src/data/catalog');
const BASE = (process.env.CATALOG_CRAWL_BASE_URL || '').replace(/\/$/, '');
if (!BASE) {
  console.error(
    'Missing CATALOG_CRAWL_BASE_URL. Set it to the catalog site origin (no trailing slash).'
  );
  process.exit(1);
}

const SEEDS = [
  '/commodities/rice',
  '/commodities/coffee',
  '/commodities/spices',
  '/commodities/oil-seeds',
  '/commodities/pulses',
  '/commodities/cereals-flour',
  '/commodities/dry-fruits',
  '/commodities/dehydrated-products',
  '/commodities/herbs',
  '/commodities/food-chemicals',
  '/commodities/animal-feed',
];

const CATEGORY_LABELS = {
  rice: 'Indian Rice',
  coffee: 'Coffee',
  spices: 'Indian Spices',
  'oil-seeds': 'Oil Seeds',
  pulses: 'Pulses',
  'cereals-flour': 'Cereals & Flour',
  'dry-fruits': 'Dry Fruits',
  'dehydrated-products': 'Dehydrated Products',
  herbs: 'Crude Drugs',
  'food-chemicals': 'Food Chemicals',
  'animal-feed': 'Animal Feed',
};

function normalizePath(href) {
  if (!href || typeof href !== 'string') return null;
  let p = href.split('#')[0].split('?')[0];
  if (!p.startsWith('/commodities')) return null;
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
}

function segments(path) {
  return path.split('/').filter(Boolean);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchHtml(path) {
  const url = BASE + path;
  const res = await fetch(url, {
    headers: {
      'user-agent': 'BridgewaresCatalogBot/1.0 (+https://bridgewares.com)',
    },
  });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.text();
}

function parsePage(html) {
  const $ = cheerio.load(html);
  const h1 = $('h1').first().text().trim() || '';
  const title = $('title').first().text().trim() || '';
  const metaDesc =
    $('meta[name="description"]').attr('content')?.trim() ||
    $('meta[property="og:description"]').attr('content')?.trim() ||
    '';
  const links = new Set();
  $('a[href]').each((_, el) => {
    const n = normalizePath($(el).attr('href') || '');
    if (n) links.add(n);
  });
  return { h1, title, metaDesc, links: [...links] };
}

function humanizeSlug(slug) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function bridgewaresShort(title) {
  return `${title} — supplied to buyer-defined grading, cleanliness, and documentation standards for bulk export, food manufacturing, and private-label programmes.`;
}

function bridgewaresLong(title, categoryLabel, subLabel) {
  return `Bridgewares sources and exports ${title} under agreed specifications for ${categoryLabel}${subLabel ? ` (${subLabel})` : ''}. We support containerised shipments, consistent quality parameters, and export documentation aligned to your destination market. Enquire for grades, packaging, and MOQ.`;
}

async function main() {
  const queue = [...SEEDS];
  const seen = new Set(queue);
  const pageData = new Map();

  while (queue.length) {
    const path = queue.shift();
    try {
      const html = await fetchHtml(path);
      const parsed = parsePage(html);
      pageData.set(path, parsed);
      for (const link of parsed.links) {
        if (!seen.has(link)) {
          seen.add(link);
          queue.push(link);
        }
      }
    } catch (e) {
      console.warn('Skip/fail:', path, e.message);
    }
    await sleep(120);
  }

  const allPaths = [...seen].filter((p) => p.startsWith('/commodities')).sort();

  /** @type {Map<string, Set<string>>} */
  const children = new Map();
  for (const p of allPaths) {
    const parent = p.slice(0, p.lastIndexOf('/')) || p;
    if (parent === p) continue;
    if (!children.has(parent)) children.set(parent, new Set());
    children.get(parent).add(p);
  }

  const productPaths = allPaths.filter((p) => segments(p).length >= 4);
  const subcatPaths = allPaths.filter((p) => {
    const segs = segments(p);
    if (segs.length !== 3) return false;
    return productPaths.some((pp) => pp.startsWith(p + '/'));
  });
  const categoryPaths = allPaths.filter((p) => {
    const segs = segments(p);
    return segs.length === 2;
  });

  const categories = [];

  for (const catPath of categoryPaths.sort()) {
    const segs = segments(catPath);
    const catSlug = segs[1];
    if (!CATEGORY_LABELS[catSlug]) continue;

    const subs = subcatPaths.filter((s) => s.startsWith(catPath + '/')).sort();

    const subcategories = [];
    for (const subPath of subs) {
      const subSegs = segments(subPath);
      const subSlug = subSegs[2];
      const subMeta = pageData.get(subPath);
      const subTitle = subMeta?.h1 || humanizeSlug(subSlug);

      const prods = productPaths
        .filter((pp) => pp.startsWith(subPath + '/'))
        .sort();

      const products = [];
      for (const prodPath of prods) {
        const prodSlug = prodPath.split('/').pop();
        const pm = pageData.get(prodPath);
        const prodTitle = pm?.h1 || humanizeSlug(prodSlug);
        const shortDescription = bridgewaresShort(prodTitle);
        const longDescription = bridgewaresLong(
          prodTitle,
          CATEGORY_LABELS[catSlug],
          subTitle
        );
        products.push({
          slug: prodSlug,
          title: prodTitle,
          shortDescription,
          longDescription,
          seoTitle: `${prodTitle} | Bridgewares`,
          seoDescription: shortDescription.slice(0, 160),
        });
      }

      subcategories.push({
        slug: subSlug,
        title: subTitle,
        shortDescription: bridgewaresShort(subTitle),
        longDescription: bridgewaresLong(
          subTitle,
          CATEGORY_LABELS[catSlug],
          ''
        ),
        products,
      });
    }

    const catTitle = CATEGORY_LABELS[catSlug];
    categories.push({
      slug: catSlug,
      title: catTitle,
      shortDescription: bridgewaresShort(catTitle),
      longDescription: bridgewaresLong(catTitle, catTitle, ''),
      subcategories,
    });
  }

  categories.sort((a, b) => a.title.localeCompare(b.title));

  const manifest = {
    generatedAt: new Date().toISOString(),
    source: 'bridgewares',
    totals: {
      categories: categories.length,
      subcategories: categories.reduce((n, c) => n + c.subcategories.length, 0),
      products: categories.reduce(
        (n, c) =>
          n + c.subcategories.reduce((m, s) => m + s.products.length, 0),
        0
      ),
      urlsCrawled: pageData.size,
    },
    byCategory: categories.map((c) => ({
      slug: c.slug,
      subcategories: c.subcategories.map((s) => ({
        slug: s.slug,
        productCount: s.products.length,
      })),
    })),
  };

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(
    join(OUT_DIR, 'catalog.generated.json'),
    JSON.stringify({ categories }, null, 2),
    'utf8'
  );
  await writeFile(
    join(OUT_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  console.log('Wrote catalog.generated.json + manifest.json');
  console.log(JSON.stringify(manifest.totals, null, 2));
  console.log(
    'Next: run `pnpm catalog:images` to download WebP heroes into src/assets/images/products/.'
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
