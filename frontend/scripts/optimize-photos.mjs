#!/usr/bin/env node
/**
 * Shrinks big photos in public/photos IN PLACE so the site loads fast:
 * longest edge ≤ 1400 px, re-encoded (JPEG q82 / WebP q80 / PNG→JPEG when opaque photo), EXIF rotation applied.
 * Only files larger than 350 KB or wider than 1400 px are touched. Keep your originals somewhere else!
 *   npm run photos:optimize
 */
import { readdirSync, statSync, renameSync, unlinkSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

let sharp;
try { sharp = (await import('sharp')).default; } catch { console.error('photos:optimize needs "sharp" — run `npm install` first.'); process.exit(1); }

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'photos');
const MAX = 1400, LIMIT = 350 * 1024;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
let changed = 0, saved = 0;

for (const f of walk(root)) {
  const ext = extname(f).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) continue;
  const before = statSync(f).size;
  const img = sharp(f, { failOn: 'none' }).rotate();
  const meta = await img.metadata();
  if (before <= LIMIT && Math.max(meta.width ?? 0, meta.height ?? 0) <= MAX) continue;
  let pipe = img.resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true });
  let out = f;
  if (ext === '.webp') pipe = pipe.webp({ quality: 80 });
  else if (ext === '.png' && !meta.hasAlpha) { pipe = pipe.jpeg({ quality: 82, mozjpeg: true }); out = f.slice(0, -ext.length) + '.jpg'; }
  else if (ext === '.png') pipe = pipe.png({ compressionLevel: 9 });
  else pipe = pipe.jpeg({ quality: 82, mozjpeg: true });
  const tmp = f + '.tmp';
  await pipe.toFile(tmp);
  const after = statSync(tmp).size;
  if (after >= before && out === f) { unlinkSync(tmp); continue; }
  if (out !== f) unlinkSync(f);
  renameSync(tmp, out);
  changed++; saved += before - after;
  console.log(`  ${f.slice(root.length + 1)}  ${(before / 1024) | 0} KB → ${(after / 1024) | 0} KB`);
}
console.log(`photos:optimize — ${changed} file(s) shrunk, ${(saved / 1048576).toFixed(1)} MB saved.`);
await import('./photos.mjs');
