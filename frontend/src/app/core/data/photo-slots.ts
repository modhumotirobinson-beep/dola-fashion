import { ArtSpec } from '../../shared/ui/art';
import { BLOG, CATEGORIES, DESIGNS, FABRICS, PRODUCTS, productViews } from './catalog.data';
import { SITE_ART } from './site-art';

export type SlotGroup = 'Site' | 'Categories' | 'Products' | 'Designs' | 'Fabrics' | 'Blog';

export interface PhotoSlot {
  group: SlotGroup;
  /** manifest key — also the file path under public/photos (without extension) */
  key: string;
  label: string;
  /** where it is shown / how to shoot it */
  note: string;
  spec: ArtSpec;
}

const VIEW_NOTE = ['Front, full length — main shop image', 'Second angle — shown on hover', 'Back view', 'Fabric / embroidery close-up'];

/** Every place a real photograph can replace generated artwork. */
export function photoSlots(): PhotoSlot[] {
  const out: PhotoSlot[] = [];
  out.push({ group: 'Site', key: 'site/hero', label: 'Homepage hero', note: 'Landscape-leaning or 4:5, model in outfit. Right 58% of the hero; keep the left calm.', spec: { kind: 'rail', color: '#b98787', photo: 'site/hero' } });
  const site: Array<[string, string, ArtSpec]> = [
    ['Custom tailoring intro (home)', 'Portrait 3:4 — a custom gown or three piece', SITE_ART.tailoring],
    ['Tape-measure inset (home)', 'Square — measuring tape detail', SITE_ART.tape],
    ['Fabric panel (home “Why Dola”)', 'Landscape 16:10 — fabric folds / embroidery', SITE_ART.fabric],
    ['Factory (home “Manufacturing”)', 'Portrait 4:5 — cutting table, sewing line, tailors at work', SITE_ART.factory],
    ['Outlet (home + Our Outlet)', 'Square — Jamuna Future Park shopfront or interior', SITE_ART.outlet],
    ['About us', 'Portrait 4:5 — atelier or outlet rail', SITE_ART.about],
    ['Custom tailoring hero', 'Portrait 3:4 — custom outfit', SITE_ART.customHero],
    ['Custom tailoring tape inset', 'Square — measuring detail', SITE_ART.customTape],
    ['Neckline — round', 'Portrait 3:4 — close-up of a round neck', SITE_ART.necks[0]],
    ['Neckline — V-neck', 'Portrait 3:4 — close-up of a V-neck', SITE_ART.necks[1]],
    ['Neckline — square / boat', 'Portrait 3:4 — close-up of a square neck', SITE_ART.necks[2]],
    ...SITE_ART.social.map((s, i): [string, string, ArtSpec] => [`Social gallery ${i + 1}`, 'Square — behind-the-scenes / styling shot', s]),
    ...Object.entries(SITE_ART.book).map(([id, s]): [string, string, ArtSpec] => [`Booking tile — ${id}`, 'Portrait 4:5 — typical garment of this category', s]),
  ];
  for (const [label, note, spec] of site) out.push({ group: 'Site', key: spec.photo!, label, note, spec });

  for (const c of CATEGORIES) out.push({ group: 'Categories', key: c.art.photo!, label: c.name, note: 'Portrait 4:5 — category tile (home + mega menu)', spec: c.art });

  for (const p of PRODUCTS) {
    productViews(p).forEach((v, i) => out.push({ group: 'Products', key: v.photo!, label: `${p.name} · ${['Front', 'Angle 2', 'Back', 'Fabric'][i]}`, note: VIEW_NOTE[i], spec: v }));
  }
  for (const d of DESIGNS) out.push({ group: 'Designs', key: d.art.photo!, label: `${d.id} · ${d.name}`, note: 'Portrait 3:4 — design gallery + booking', spec: d.art });
  for (const f of FABRICS) out.push({ group: 'Fabrics', key: f.art.photo!, label: f.name, note: 'Square — fabric swatch / drape close-up', spec: f.art });
  for (const b of BLOG) out.push({ group: 'Blog', key: b.art.photo!, label: b.title, note: 'Landscape 4:3 — article cover', spec: b.art });
  return out;
}

export const POOLS: Array<{ name: string; note: string }> = [
  { name: 'three-piece', note: 'Three-piece sets (kameez + trouser + dupatta), full length' },
  { name: 'kurti', note: 'Kurtis, full length or 3/4' },
  { name: 'dress', note: 'Midi / A-line / evening dresses' },
  { name: 'gown', note: 'Gowns, anarkalis, wedding wear (falls back to dress)' },
  { name: 'fabric', note: 'Fabric close-ups and swatches' },
];
