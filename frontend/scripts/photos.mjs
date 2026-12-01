#!/usr/bin/env node
/**
 * Scans public/photos and writes public/photos/manifest.json so the app knows which real photos exist.
 *   npm run photos          one-off (also runs before `npm start` and `npm run build`)
 *   npm run photos -- --watch   regenerate whenever you add or remove a photo
 * Keys are lower-case and extension-less: products/noor-jacquard-three-piece/1.jpg -> "products/noor-jacquard-three-piece/1".
 */
import { existsSync, readdirSync, statSync, writeFileSync, watch } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'photos');
const EXT = /\.(jpe?g|png|webp|avif)$/i;
const rank = (f) => ['.webp', '.avif', '.jpg', '.jpeg', '.png'].indexOf(f.slice(f.lastIndexOf('.')).toLowerCase());

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (EXT.test(e.name)) out.push(p);
  }
  return out;
}

function build() {
  if (!existsSync(root)) return console.log('photos: no public/photos folder — nothing to do.');
  const files = {};
  const pools = {};
  const big = [];
  const list = walk(root)
    .map((p) => relative(root, p).split(sep).join('/'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }) || rank(a) - rank(b));
  for (const f of list) {
    const key = f.replace(EXT, '').toLowerCase();
    if (!(key in files)) files[key] = f;
    const m = /^pool\/([^/]+)\/[^/]+$/i.exec(f);
    if (m) (pools[m[1].toLowerCase()] ??= []).push(f);
    if (statSync(join(root, f)).size > 600 * 1024) big.push(f);
  }
  writeFileSync(join(root, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString(), files, pools }, null, 1));
  const poolInfo = Object.entries(pools).map(([k, v]) => `${k}:${v.length}`).join(' ') || 'none';
  console.log(`photos: ${list.length} image(s) indexed · pools → ${poolInfo}`);
  if (big.length) console.log(`photos: ${big.length} file(s) over 600 KB (pages will load slowly) — run "npm run photos:optimize". e.g. ${big.slice(0, 3).join(', ')}`);
}

build();
if (process.argv.includes('--watch')) {
  let t;
  watch(root, { recursive: true }, (_e, name) => {
    if (name && /manifest\.json$/i.test(name)) return;
    clearTimeout(t);
    t = setTimeout(build, 300);
  });
  console.log('photos: watching public/photos … (Ctrl+C to stop)');
}
