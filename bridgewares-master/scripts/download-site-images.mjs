import { Buffer } from 'node:buffer';
/**
 * Downloads auxiliary images listed in src/data/site/site-images.manifest.json,
 * re-encodes as WebP via sharp, writes to src/assets/images/site/compliance/.
 * The manifest is currently empty so the site does not ship third-party certificate scans.
 * Run: pnpm site:images
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const MANIFEST = join(ROOT, 'src/data/site/site-images.manifest.json');
const OUT_DIR = join(ROOT, 'src/assets/images/site/compliance');

const UA = 'BridgewaresSiteImagesBot/1.0 (+https://bridgewares.com)';

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function toWebp(buffer) {
  return sharp(buffer)
    .rotate()
    .resize({ width: 720, withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toBuffer();
}

async function main() {
  const raw = await readFile(MANIFEST, 'utf8');
  const items = JSON.parse(raw);
  await mkdir(OUT_DIR, { recursive: true });

  const failures = [];
  let ok = 0;

  for (const { url, outFile } of items) {
    const dest = join(OUT_DIR, outFile.replace(/\.[^.]+$/, '.webp'));
    try {
      const buf = await fetchBuffer(url);
      const webp = await toWebp(buf);
      await writeFile(dest, webp);
      ok += 1;
      console.log('ok', outFile);
    } catch (e) {
      failures.push({ url, outFile, error: String(e?.message || e) });
      console.error('fail', outFile, e);
    }
  }

  console.log(
    `\nDone: ${ok}/${items.length} written to src/assets/images/site/compliance/`
  );
  if (failures.length) {
    console.error('Failures:', failures);
    process.exitCode = 1;
  }
}

main();
