/**
 * Uploads local WebP catalogue/site images and optional hero video to Cloudflare R2
 * using the Wrangler CLI (`r2 object put`), so URLs match PUBLIC_ASSETS_BASE_URL paths:
 *   images/...  ← src/assets/images/...
 *   video/...   ← public/video/...
 *
 * Incremental: compares SHA-256 of each local file to `.r2-sync-manifest.json` (repo root,
 * gitignored). Unchanged files are skipped — no `put` unless content changed.
 *
 * Auth: `wrangler login` or set CLOUDFLARE_API_TOKEN (R2 write).
 *
 * Run: pnpm r2:sync
 * Dry run (print only): R2_SYNC_DRY_RUN=1 pnpm r2:sync
 * Ignore manifest (upload all): R2_SYNC_FULL=1 pnpm r2:sync
 */
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const WRANGLER_CLI = join(ROOT, 'node_modules/wrangler/bin/wrangler.js');
const IMAGES_ROOT = join(ROOT, 'src/assets/images');
const VIDEO_ROOT = join(ROOT, 'public/video');

const BUCKET = (process.env.R2_BUCKET || 'bridgewares').replace(/^\/+|\/+$/g, '');
const DRY = process.env.R2_SYNC_DRY_RUN === '1' || process.env.R2_SYNC_DRY_RUN === 'true';
const FULL =
  process.env.R2_SYNC_FULL === '1' || process.env.R2_SYNC_FULL === 'true';
const MANIFEST_PATH = join(ROOT, '.r2-sync-manifest.json');
const CONCURRENCY = Math.max(
  1,
  Math.min(16, Number.parseInt(process.env.R2_SYNC_CONCURRENCY || '4', 10) || 4)
);

/** @returns {Promise<Record<string, string>>} */
async function loadManifest() {
  if (FULL) return {};
  try {
    const raw = await readFile(MANIFEST_PATH, 'utf8');
    const data = JSON.parse(raw);
    if (data && typeof data.entries === 'object' && data.entries !== null) {
      return /** @type {Record<string, string>} */ (data.entries);
    }
  } catch {
    /* missing or invalid */
  }
  return {};
}

/**
 * @param {Record<string, string>} entries
 */
async function saveManifest(entries) {
  const tmp = `${MANIFEST_PATH}.${process.pid}.tmp`;
  const body = `${JSON.stringify({ v: 1, entries }, null, 0)}\n`;
  await writeFile(tmp, body, 'utf8');
  await rename(tmp, MANIFEST_PATH);
}

/**
 * @param {string} filePath
 * @returns {Promise<string>} hex sha256
 */
function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const rs = createReadStream(filePath);
    rs.on('error', reject);
    rs.on('data', (chunk) => hash.update(chunk));
    rs.on('end', () => resolve(hash.digest('hex')));
  });
}

/** @param {string} dir */
async function pathExists(dir) {
  try {
    await stat(dir);
    return true;
  } catch {
    return false;
  }
}

/**
 * @param {string} dir
 * @param {string} relBase posix-style relative path under root (no leading slash)
 * @param {(name: string) => boolean} fileFilter
 * @param {(rel: string) => string} keyFromRel
 */
async function collectFiles(dir, relBase, fileFilter, keyFromRel) {
  /** @type {{ full: string; key: string; contentType: string }[]} */
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const rel = relBase ? `${relBase}/${e.name}` : e.name;
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await collectFiles(full, rel, fileFilter, keyFromRel)));
    } else if (e.isFile() && fileFilter(e.name)) {
      out.push({
        full,
        key: keyFromRel(rel),
        contentType: e.name.endsWith('.webp')
          ? 'image/webp'
          : e.name.endsWith('.mp4')
            ? 'video/mp4'
            : 'application/octet-stream',
      });
    }
  }
  return out;
}

/**
 * @param {{ full: string; key: string; contentType: string }[]} jobs
 */
async function runPool(jobs, worker) {
  let next = 0;
  async function runOne() {
    for (;;) {
      const i = next++;
      if (i >= jobs.length) return;
      await worker(jobs[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, jobs.length) }, runOne));
}

/**
 * @param {{ full: string; key: string; contentType: string }} job
 */
async function putObject(job) {
  const objectPath = `${BUCKET}/${job.key}`;
  const args = [
    WRANGLER_CLI,
    'r2',
    'object',
    'put',
    objectPath,
    '--file',
    job.full,
    '--remote',
    '--content-type',
    job.contentType,
    '--cache-control',
    'public, max-age=31536000, immutable',
    '--force',
  ];
  const { stderr } = await execFileAsync(process.execPath, args, {
    cwd: ROOT,
    env: process.env,
    maxBuffer: 10 * 1024 * 1024,
  });
  if (stderr?.trim()) {
    console.error(stderr);
  }
  console.log(`put ${objectPath}`);
}

async function main() {
  /** @type {{ full: string; key: string; contentType: string }[]} */
  const jobs = [];

  /**
   * Map repo-relative path under IMAGES_ROOT to R2 key (always `images/...` as in public URLs).
   * Strips a leading `images/` folder so both `products/foo.webp` and `images/products/foo.webp` → `images/products/foo.webp`.
   * @param {string} rel
   */
  function imageKeyFromRepoRel(rel) {
    let r = rel.replaceAll('\\', '/');
    if (r.startsWith('images/')) {
      r = r.slice('images/'.length);
    }
    return `images/${r}`;
  }

  if (await pathExists(IMAGES_ROOT)) {
    const webps = await collectFiles(
      IMAGES_ROOT,
      '',
      (n) => n.endsWith('.webp'),
      imageKeyFromRepoRel
    );
    jobs.push(...webps);
  } else {
    console.warn(`skip images: missing ${relative(ROOT, IMAGES_ROOT)}`);
  }

  if (await pathExists(VIDEO_ROOT)) {
    const videos = await collectFiles(
      VIDEO_ROOT,
      '',
      (n) => n.endsWith('.mp4'),
      (rel) => `video/${rel.replaceAll('\\', '/')}`
    );
    jobs.push(...videos);
  }

  if (jobs.length === 0) {
    console.error('No files to upload (no WebP under src/assets/images, no MP4 under public/video).');
    process.exit(1);
  }

  /** @type {Map<string, { full: string; key: string; contentType: string }>} */
  const byKey = new Map();
  for (const job of jobs) {
    const prev = byKey.get(job.key);
    if (prev) {
      console.warn(
        `duplicate R2 key "${job.key}" — keeping ${relative(ROOT, prev.full)}, skipping ${relative(ROOT, job.full)}`
      );
      continue;
    }
    byKey.set(job.key, job);
  }
  const deduped = [...byKey.values()];

  deduped.sort((a, b) => a.key.localeCompare(b.key));

  const manifest = await loadManifest();
  if (FULL) {
    console.log('R2_SYNC_FULL=1 — comparing manifest skipped; all objects will be considered changed.');
  }

  /** @type {Map<string, string>} */
  const hashes = new Map();
  console.log(`Hashing ${deduped.length} local file(s)…`);
  await runPool(deduped, async (job) => {
    const h = await sha256File(job.full);
    hashes.set(job.key, h);
  });

  const toUpload = deduped.filter((job) => hashes.get(job.key) !== manifest[job.key]);
  const skipped = deduped.length - toUpload.length;

  console.log(
    `${DRY ? 'Dry run: ' : ''}R2 bucket "${BUCKET}": ${skipped} unchanged (skip), ${toUpload.length} to upload (concurrency ${CONCURRENCY}).`
  );

  /** @type {Set<string>} */
  const failedKeys = new Set();

  if (DRY) {
    for (const job of toUpload) {
      console.log(`[dry-run] would put ${BUCKET}/${job.key}`);
    }
  } else {
    await runPool(toUpload, async (job) => {
      try {
        await putObject(job);
      } catch (err) {
        failedKeys.add(job.key);
        console.error(`FAILED ${BUCKET}/${job.key}:`, err?.message || err);
      }
    });
  }

  const failed = failedKeys.size;
  if (failed > 0) {
    console.error(`Finished with ${failed} failure(s).`);
  }

  if (!DRY) {
    /** @type {Record<string, string>} */
    const nextEntries = {};
    for (const job of deduped) {
      const h = hashes.get(job.key);
      if (!h) continue;
      if (failedKeys.has(job.key)) {
        const prev = manifest[job.key];
        if (prev) nextEntries[job.key] = prev;
        continue;
      }
      nextEntries[job.key] = h;
    }
    try {
      await saveManifest(nextEntries);
      console.log(`Wrote ${relative(ROOT, MANIFEST_PATH)} (${Object.keys(nextEntries).length} key(s)).`);
    } catch (e) {
      console.error('Could not save manifest:', e?.message || e);
      if (failed === 0) process.exit(1);
    }
  }

  if (failed > 0) {
    process.exit(1);
  }
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
