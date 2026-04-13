#!/usr/bin/env node
/**
 * Rebuild leadership WebPs in src/assets/images/site/team/ when only tiny
 * thumbnails exist (e.g. 128px from the public site). Lanczos upscale to
 * TARGET_W for cleaner display at card sizes — replace with real ≥800px
 * originals when available for actual detail.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEAM_DIR = path.join(__dirname, '../src/assets/images/site/team');
const TARGET_W = 560;

async function main() {
  const files = fs
    .readdirSync(TEAM_DIR)
    .filter((f) => f.endsWith('.webp') && !f.startsWith('.'));

  for (const f of files) {
    const p = path.join(TEAM_DIR, f);
    const meta = await sharp(p).metadata();
    if (!meta.width) continue;
    if (meta.width >= TARGET_W) {
      console.log(`${f}: ${meta.width}px — skip (already wide enough)`);
      continue;
    }
    const tmp = `${p}.tmp.webp`;
    await sharp(p)
      .resize({
        width: TARGET_W,
        kernel: sharp.kernel.lanczos3,
        withoutEnlargement: false,
      })
      .webp({ quality: 90, effort: 6, smartSubsample: true })
      .toFile(tmp);
    fs.renameSync(tmp, p);
    const m2 = await sharp(p).metadata();
    console.log(`${f}: ${meta.width}px → ${m2.width}px`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
