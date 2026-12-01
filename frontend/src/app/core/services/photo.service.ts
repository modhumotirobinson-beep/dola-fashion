import { Injectable, computed, signal } from '@angular/core';
import { ArtSpec } from '../../shared/ui/art';

interface Manifest {
  files: Record<string, string>;
  pools: Record<string, string[]>;
}

const DB = 'dola-photos';
const STORE = 'img';
const MAX_EDGE = 1400;

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await idb();
  return new Promise<T>((res, rej) => {
    const t = db.transaction(STORE, mode);
    const rq = fn(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); res(rq.result); };
    t.onerror = () => { db.close(); rej(t.error); };
  });
}

/** Resize + compress an image so uploads stay small and the demo stays fast */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/jpeg', 0.85));
}

/**
 * Real-photo lookup. Two sources:
 *  1. Photos uploaded in Admin (saved in THIS browser's IndexedDB — demo only; the full system stores them on the server)
 *  2. Files committed under public/photos (indexed into manifest.json by `npm run photos`)
 * Lookup order for a slot: uploaded → folder → fallback pool (uploaded pool first, then folder pool) → null (draw SVG).
 */
@Injectable({ providedIn: 'root' })
export class PhotoService {
  private readonly m = signal<Manifest>({ files: {}, pools: {} });
  /** key (lower-case) → object URL of a photo uploaded in this browser */
  private readonly up = signal<Record<string, string>>({});

  readonly count = computed(() => Object.keys(this.m().files).length + Object.keys(this.up()).length);
  readonly uploadCount = computed(() => Object.keys(this.up()).length);
  readonly poolSizes = computed(() => {
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(this.m().pools)) out[k] = v.length;
    for (const k of Object.keys(this.up())) {
      const mt = /^pool\/([^/]+)\//.exec(k);
      if (mt) out[mt[1]] = (out[mt[1]] ?? 0) + 1;
    }
    return out;
  });

  async load(): Promise<void> {
    try {
      const res = await fetch(new URL('photos/manifest.json', document.baseURI), { cache: 'no-cache' });
      if (res.ok) {
        const j = (await res.json()) as Partial<Manifest>;
        this.m.set({ files: j.files ?? {}, pools: j.pools ?? {} });
      }
    } catch {
      /* no manifest → artwork */
    }
    try {
      const db = await idb();
      const all = await new Promise<Record<string, Blob>>((res, rej) => {
        const out: Record<string, Blob> = {};
        const t = db.transaction(STORE, 'readonly');
        const cur = t.objectStore(STORE).openCursor();
        cur.onsuccess = () => {
          const c = cur.result;
          if (c) { out[String(c.key)] = c.value as Blob; c.continue(); }
        };
        t.oncomplete = () => { db.close(); res(out); };
        t.onerror = () => { db.close(); rej(t.error); };
      });
      const urls: Record<string, string> = {};
      for (const [k, b] of Object.entries(all)) urls[k] = URL.createObjectURL(b);
      this.up.set(urls);
    } catch {
      /* IndexedDB unavailable (e.g. private mode) → uploads just won't persist */
    }
  }

  // ── uploads (Admin) ──────────────────────────────────────────
  /** Save an uploaded photo for a slot key (replaces any existing one). Throws if the file isn't a readable image. */
  async put(key: string, file: File): Promise<void> {
    const blob = await shrink(file);
    const k = key.toLowerCase();
    try { await tx('readwrite', (s) => s.put(blob, k)); } catch { /* still show it for this session */ }
    const old = this.up()[k];
    this.up.update((u) => ({ ...u, [k]: URL.createObjectURL(blob) }));
    if (old) URL.revokeObjectURL(old);
  }

  async remove(key: string): Promise<void> {
    const k = key.toLowerCase();
    try { await tx('readwrite', (s) => s.delete(k)); } catch { /* ignore */ }
    const old = this.up()[k];
    if (!old) return;
    this.up.update((u) => { const { [k]: _gone, ...rest } = u; return rest; });
    URL.revokeObjectURL(old);
  }

  async clearUploads(): Promise<void> {
    try { await tx('readwrite', (s) => s.clear()); } catch { /* ignore */ }
    Object.values(this.up()).forEach((u) => URL.revokeObjectURL(u));
    this.up.set({});
  }

  isUploaded(key: string | undefined | null): boolean {
    return !!key && !!this.up()[key.toLowerCase()];
  }

  /** Uploaded photos in a pool, newest last: [{ key, url }] */
  uploadedPool(name: string): Array<{ key: string; url: string }> {
    const pre = `pool/${name.toLowerCase()}/`;
    return Object.entries(this.up())
      .filter(([k]) => k.startsWith(pre))
      .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
      .map(([key, url]) => ({ key, url }));
  }

  // ── lookup ───────────────────────────────────────────────────
  /** Public URL (relative to <base href>) for an image path from the manifest */
  private url(path: string): string {
    return 'photos/' + path.split('/').map(encodeURIComponent).join('/');
  }

  exact(key: string | undefined | null): string | null {
    if (!key) return null;
    const k = key.toLowerCase();
    const u = this.up()[k];
    if (u) return u;
    const p = this.m().files[k];
    return p ? this.url(p) : null;
  }

  pool(names: string | undefined, idx = 0, view = 0): string | null {
    if (!names) return null;
    for (const n of names.split(',')) {
      const name = n.trim().toLowerCase();
      const list = [...this.uploadedPool(name).map((x) => x.url), ...(this.m().pools[name] ?? []).map((p) => this.url(p))];
      if (!list.length) continue;
      const len = list.length;
      const off = view ? Math.max(1, Math.floor((len * view) / 4)) : 0; // other angles come from elsewhere in the pool
      return list[(((idx + off) % len) + len) % len];
    }
    return null;
  }

  /** Best available photo for a spec, or null when only the generated artwork exists */
  resolve(spec: ArtSpec | null | undefined): string | null {
    if (!spec) return null;
    return this.exact(spec.photoFirst) ?? this.exact(spec.photo) ?? this.pool(spec.pool, spec.poolIdx ?? 0, spec.poolView ?? 0);
  }

  /**
   * The shots to show for a product. If exact photos exist for it (uploaded or in the folder), show only those
   * (never mix in another dress from a pool); otherwise the pool-filled views; otherwise [] (use artwork).
   */
  gallery(views: ArtSpec[]): ArtSpec[] {
    const exact = views.filter((v) => this.hasExact(v));
    return exact.length ? exact : views.filter((v) => this.resolve(v));
  }

  /** true when the slot is a real, slot-specific photo (not a fallback-pool image) */
  hasExact(spec: ArtSpec | null | undefined): boolean {
    return !!spec && !!(this.exact(spec.photoFirst) ?? this.exact(spec.photo));
  }
}
