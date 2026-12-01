/**
 * DOLA FASHION — generated editorial imagery.
 *
 * The design preview has no photography, so every "photo" is drawn here as a
 * consistent studio-style SVG (garment on a brass hanger against a tonal wall).
 * Every product/design stores an `ArtSpec`. `<app-art>` is photo-first: it asks
 * PhotoService for a real photo (exact slot → fallback pool) and only draws this
 * SVG when no photograph exists. See public/photos/README.md.
 */

export type ArtKind =
  | 'kurti'
  | 'dress'
  | 'gown'
  | 'threepiece'
  | 'fabric'
  | 'tape'
  | 'spools'
  | 'rail';
export type ArtPattern = 'plain' | 'stripe' | 'dots' | 'floral' | 'check' | 'jacquard';
export type ArtView = 'front' | 'detail' | 'back' | 'fabric';

export interface ArtSpec {
  kind: ArtKind;
  color: string;
  accent?: string;
  bg?: string;
  variant?: number;
  pattern?: ArtPattern;
  view?: ArtView;
  /** Photo slot key, e.g. `products/noor-jacquard-three-piece/1`. Resolved against public/photos/manifest.json */
  photo?: string;
  /** Tried before `photo` — used for a colour-specific shot */
  photoFirst?: string;
  /** Fallback photo pool(s), comma separated in priority order, e.g. `gown,dress` → public/photos/pool/<name>/ */
  pool?: string;
  poolIdx?: number;
  /** which angle of a pool slot (0 front, 1 second angle, 2 back) — spreads photos so views differ */
  poolView?: number;
}

// ── colour helpers ───────────────────────────────────────────
function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function toHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
/** p > 0 lightens, p < 0 darkens (−1…1) */
export function shade(hex: string, p: number): string {
  const [r, g, b] = rgb(hex);
  const t = p < 0 ? 0 : 255;
  const k = Math.abs(p);
  return toHex(r + (t - r) * k, g + (t - g) * k, b + (t - b) * k);
}
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
function luminance(hex: string): number {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
const n1 = (n: number) => Math.round(n * 10) / 10;

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

const BRASS = '#a98f63';
const GOLD = '#c9ad7c';

// ── geometry ─────────────────────────────────────────────────
interface Geo {
  sw: number; // shoulder half width
  nw: number; // neck half width
  nd: number; // neck depth
  bw: number; // bust half width
  ww: number; // waist half width
  waistY: number;
  hw: number; // hem half width
  hemY: number;
  f1: number;
  f2: number;
  hemC: number;
}
const GEO: Record<'kurti' | 'dress' | 'gown' | 'kameez', Geo> = {
  kurti: { sw: 46, nw: 15, nd: 9, bw: 42, ww: 39, waistY: 190, hw: 52, hemY: 308, f1: 2, f2: 3, hemC: 8 },
  dress: { sw: 42, nw: 14, nd: 12, bw: 35, ww: 27, waistY: 168, hw: 92, hemY: 342, f1: 8, f2: 18, hemC: 16 },
  gown: { sw: 40, nw: 14, nd: 14, bw: 33, ww: 25, waistY: 164, hw: 120, hemY: 374, f1: 12, f2: 28, hemC: 20 },
  kameez: { sw: 44, nw: 15, nd: 10, bw: 39, ww: 35, waistY: 190, hw: 48, hemY: 262, f1: 2, f2: 3, hemC: 6 },
};

function bodyPath(g: Geo, neck: number, back: boolean, cx = 150): string {
  const top = 72;
  const nd = back ? g.nd * 0.35 : g.nd;
  const sy = 86;
  let neckline: string;
  if (back) neckline = `Q${cx} ${n1(top + nd * 2)} ${cx + g.nw} ${top}`;
  else if (neck === 1) neckline = `L${cx} ${n1(top + nd * 1.7)} L${cx + g.nw} ${top}`;
  else if (neck === 2) neckline = `L${cx - g.nw} ${top + nd} L${cx + g.nw} ${top + nd} L${cx + g.nw} ${top}`;
  else neckline = `Q${cx} ${n1(top + nd * 2)} ${cx + g.nw} ${top}`;

  const d = g.hemY - g.waistY;
  const y1 = n1(g.waistY + d * 0.35);
  const y2 = n1(g.hemY - d * 0.3);
  return (
    `M${cx - g.nw} ${top} ${neckline} L${cx + g.sw} ${sy} ` +
    `C${cx + g.sw - 2} ${sy + 16} ${cx + g.bw + 4} ${sy + 18} ${cx + g.bw} 124 ` +
    `C${cx + g.bw - 2} 146 ${cx + g.ww + 2} ${g.waistY - 20} ${cx + g.ww} ${g.waistY} ` +
    `C${cx + g.ww + g.f1} ${y1} ${cx + g.hw - g.f2} ${y2} ${cx + g.hw} ${g.hemY} ` +
    `Q${cx} ${g.hemY + g.hemC} ${cx - g.hw} ${g.hemY} ` +
    `C${cx - g.hw + g.f2} ${y2} ${cx - g.ww - g.f1} ${y1} ${cx - g.ww} ${g.waistY} ` +
    `C${cx - g.ww - 2} ${g.waistY - 20} ${cx - g.bw + 2} 146 ${cx - g.bw} 124 ` +
    `C${cx - g.bw - 4} ${sy + 18} ${cx - g.sw + 2} ${sy + 16} ${cx - g.sw} ${sy} Z`
  );
}

function sleevePath(g: Geo, type: number, side: 1 | -1, cx = 150): string {
  if (type === 0) return '';
  const len = [0, 30, 88, 150][type];
  const x0 = cx + side * (g.sw - 3);
  const y0 = 80;
  const ox = cx + side * (g.sw + 6 + len * 0.13);
  const oy = 98 + len;
  const cw = type === 1 ? 24 : 20;
  const ix = ox - side * cw;
  const iy = oy + 6;
  const ux = cx + side * g.bw;
  const uy = 124;
  const c1x = x0 + side * (12 + len * 0.05);
  const c1y = y0 + 10 + len * 0.4;
  const c2x = (ix + ux) / 2 + side * 2;
  const c2y = (iy + uy) / 2;
  return `M${x0} ${y0} Q${n1(c1x)} ${n1(c1y)} ${n1(ox)} ${n1(oy)} L${n1(ix)} ${n1(iy)} Q${n1(c2x)} ${n1(c2y)} ${ux} ${uy} Z`;
}

function neckTrim(g: Geo, neck: number, cx = 150): string {
  const top = 72;
  const o = 6; // offset inside garment
  if (neck === 1)
    return `M${cx - g.nw + 3} ${top + 3} L${cx} ${n1(top + g.nd * 1.7 + o)} L${cx + g.nw - 3} ${top + 3}`;
  if (neck === 2)
    return `M${cx - g.nw + 2} ${top + 2} L${cx - g.nw + 2} ${top + g.nd + o} L${cx + g.nw - 2} ${top + g.nd + o} L${cx + g.nw - 2} ${top + 2}`;
  return `M${cx - g.nw + 3} ${top + 3} Q${cx} ${n1(top + g.nd * 2 + o)} ${cx + g.nw - 3} ${top + 3}`;
}

// ── pattern defs ─────────────────────────────────────────────
function patternDef(id: string, p: ArtPattern, color: string, accent: string, scale = 1): string {
  const dark = shade(color, luminance(color) > 0.55 ? -0.28 : 0.3);
  const s = (n: number) => n1(n * scale);
  switch (p) {
    case 'stripe':
      return `<pattern id="${id}" width="${s(9)}" height="${s(9)}" patternUnits="userSpaceOnUse"><rect width="${s(1.4)}" height="${s(9)}" fill="${dark}" opacity=".42"/></pattern>`;
    case 'dots':
      return `<pattern id="${id}" width="${s(12)}" height="${s(12)}" patternUnits="userSpaceOnUse"><circle cx="${s(3)}" cy="${s(3)}" r="${s(1.4)}" fill="${accent}" opacity=".7"/><circle cx="${s(9)}" cy="${s(9)}" r="${s(1.4)}" fill="${accent}" opacity=".7"/></pattern>`;
    case 'check':
      return `<pattern id="${id}" width="${s(14)}" height="${s(14)}" patternUnits="userSpaceOnUse"><path d="M0 0H${s(14)}M0 0V${s(14)}" stroke="${dark}" stroke-width="${s(1)}" opacity=".35" fill="none"/></pattern>`;
    case 'floral':
      return `<pattern id="${id}" width="${s(34)}" height="${s(34)}" patternUnits="userSpaceOnUse"><g fill="${accent}" opacity=".78"><circle cx="${s(9)}" cy="${s(6)}" r="${s(2.4)}"/><circle cx="${s(9)}" cy="${s(13)}" r="${s(2.4)}"/><circle cx="${s(5.5)}" cy="${s(9.5)}" r="${s(2.4)}"/><circle cx="${s(12.5)}" cy="${s(9.5)}" r="${s(2.4)}"/><circle cx="${s(26)}" cy="${s(24)}" r="${s(1.9)}"/><circle cx="${s(26)}" cy="${s(30)}" r="${s(1.9)}"/><circle cx="${s(23)}" cy="${s(27)}" r="${s(1.9)}"/><circle cx="${s(29)}" cy="${s(27)}" r="${s(1.9)}"/></g><g fill="${dark}" opacity=".6"><circle cx="${s(9)}" cy="${s(9.5)}" r="${s(1.2)}"/><circle cx="${s(26)}" cy="${s(27)}" r="${s(1)}"/></g></pattern>`;
    case 'jacquard':
      return `<pattern id="${id}" width="${s(16)}" height="${s(16)}" patternUnits="userSpaceOnUse"><path d="M${s(8)} ${s(1)} L${s(15)} ${s(8)} L${s(8)} ${s(15)} L${s(1)} ${s(8)} Z" fill="none" stroke="${accent}" stroke-width="${s(0.9)}" opacity=".6"/><circle cx="${s(8)}" cy="${s(8)}" r="${s(1.3)}" fill="${accent}" opacity=".6"/></pattern>`;
    default:
      return '';
  }
}

// ── garment ──────────────────────────────────────────────────
interface Garment {
  defs: string;
  body: string;
}

function garment(spec: ArtSpec, uid: string): Garment {
  const kind = spec.kind as 'kurti' | 'dress' | 'gown' | 'threepiece';
  const variant = spec.variant ?? 0;
  const view = spec.view ?? 'front';
  const back = view === 'back';
  const detail = view === 'detail';
  const color = spec.color;
  const accent = spec.accent ?? GOLD;
  const pattern = spec.pattern ?? 'plain';

  const g = kind === 'threepiece' ? GEO.kameez : GEO[kind];
  const neck = variant % 3;
  const sleeveType = kind === 'gown' ? [0, 2, 3][variant % 3] : [1, 3, 2, 0][variant % 4];
  const hi = shade(color, 0.14);
  const lo = shade(color, -0.2);
  const sleeveFill = shade(color, -0.07);

  const path = bodyPath(g, neck, back);
  const sl = sleevePath(g, sleeveType, 1) + ' ' + sleevePath(g, sleeveType, -1);
  const clip = `<clipPath id="${uid}c"><path d="${path}"/></clipPath>`;
  const grad = `<linearGradient id="${uid}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`;
  const blur = `<filter id="${uid}b" x="-20%" y="-10%" width="140%" height="130%"><feGaussianBlur stdDeviation="7"/></filter>`;
  const pat = pattern === 'plain' ? '' : patternDef(`${uid}p`, pattern, color, accent);

  let b = '';
  // soft drop shadow
  b += `<g filter="url(#${uid}b)" opacity=".2" transform="translate(9 12)"><path d="${path}" fill="#1c1a18"/>${sl ? `<path d="${sl}" fill="#1c1a18"/>` : ''}</g>`;

  // trousers + dupatta for three-piece sit behind/around kameez
  if (kind === 'threepiece') {
    const tcol = shade(color, -0.12);
    const trousers = `<path d="M${150 - 40} 268 L${150 - 2} 268 L${150 - 7} 378 L${150 - 47} 378 Z" fill="${tcol}"/><path d="M${150 + 2} 268 L${150 + 40} 268 L${150 + 47} 378 L${150 + 7} 378 Z" fill="${tcol}"/><path d="M${150 - 40} 268 L${150 + 40} 268" stroke="${shade(tcol, -0.15)}" stroke-width="1.5"/>`;
    b += `<g filter="url(#${uid}b)" opacity=".16" transform="translate(8 10)"><path d="M110 268 L148 268 L143 378 L103 378 Z M152 268 L190 268 L197 378 L157 378 Z" fill="#1c1a18"/></g>`;
    b += trousers;
    // trouser hem trim
    b += `<path d="M${150 - 46} 366 L${150 - 7} 366 M${150 + 7} 366 L${150 + 46} 366" stroke="${accent}" stroke-width="2.2" opacity=".85"/>`;
  }

  // hanger
  b += `<path d="M150 70 L150 52 C150 44 160 44 160 36 C160 28 152 26 148 32" fill="none" stroke="${BRASS}" stroke-width="2.2" stroke-linecap="round"/>`;
  b += `<path d="M${150 - g.sw - 14} 92 Q150 54 ${150 + g.sw + 14} 92" fill="none" stroke="${BRASS}" stroke-width="2.4" stroke-linecap="round"/>`;

  // sleeves (behind body)
  if (sl.trim()) b += `<path d="${sl}" fill="${sleeveFill}"/>`;
  // body
  b += `<path d="${path}" fill="url(#${uid}g)"/>`;
  if (pat) {
    b += `<path d="${path}" fill="url(#${uid}p)"/>`;
    if (sl.trim()) b += `<path d="${sl}" fill="url(#${uid}p)" opacity=".85"/>`;
  }

  // drape folds
  const foldCol = shade(color, -0.3);
  let folds = '';
  const fl = kind === 'dress' || kind === 'gown' ? 7 : 4;
  for (let i = 0; i < fl; i++) {
    const t = (i + 1) / (fl + 1);
    const x1 = 150 + (t - 0.5) * 2 * (g.ww + 6);
    const x2 = 150 + (t - 0.5) * 2 * (g.hw - 6);
    folds += `M${n1(x1)} ${g.waistY + 6} Q${n1((x1 + x2) / 2 + (i % 2 ? 5 : -5))} ${n1((g.waistY + g.hemY) / 2)} ${n1(x2)} ${g.hemY - 6} `;
  }
  b += `<g clip-path="url(#${uid}c)"><path d="${folds}" fill="none" stroke="${foldCol}" stroke-width="1.2" opacity=".16"/>`;
  // light sweep on the left
  b += `<path d="M${150 - g.hw} 90 L${150 - g.hw * 0.35} 90 L${150 - g.hw * 0.6} ${g.hemY + 20} L${150 - g.hw - 10} ${g.hemY + 20} Z" fill="#fff" opacity=".07"/>`;

  // hem band
  if (variant % 2 === 0) {
    b += `<rect x="0" y="${g.hemY - 26}" width="300" height="60" fill="${accent}" opacity=".88"/><rect x="0" y="${g.hemY - 28}" width="300" height="1.6" fill="${shade(accent, -0.2)}" opacity=".8"/>`;
    b += `<path d="M0 ${g.hemY - 15} H300" stroke="${shade(accent, 0.4)}" stroke-width="1" stroke-dasharray="2 4" opacity=".9"/>`;
  } else {
    b += `<rect x="0" y="${g.hemY - 14}" width="300" height="40" fill="${shade(color, -0.1)}" opacity=".7"/>`;
    b += `<path d="M0 ${g.hemY - 14} H300" stroke="${accent}" stroke-width="1.6"/>`;
  }
  // yoke embroidery
  if (!back && variant % 3 !== 1) {
    const yy = 112;
    let dots = '';
    for (let i = -4; i <= 4; i++) {
      dots += `<circle cx="${150 + i * 7}" cy="${yy + Math.abs(i) * 1.3}" r="${i % 2 ? 1.4 : 2}" fill="${accent}"/>`;
    }
    b += `<g opacity=".95">${dots}<path d="M${150 - 34} ${yy + 12} Q150 ${yy + 22} ${150 + 34} ${yy + 12}" stroke="${accent}" fill="none" stroke-width="1.1" stroke-dasharray="1.5 3.5" stroke-linecap="round"/></g>`;
  }
  b += `</g>`;

  // neck trim
  b += `<path d="${back ? `M${150 - g.nw + 3} 75 Q150 ${72 + g.nd * 0.35 * 2 + 5} ${150 + g.nw - 3} 75` : neckTrim(g, neck)}" fill="none" stroke="${accent}" stroke-width="1.8" stroke-dasharray="${variant % 2 ? '1 3.4' : 'none'}" stroke-linecap="round"/>`;

  // placket / back zip
  if (kind === 'kurti' && !back && variant % 2 === 1) {
    b += `<path d="M150 ${72 + g.nd * 1.7 + 4} V${g.waistY + 30}" stroke="${shade(color, -0.25)}" stroke-width="1" opacity=".6"/>`;
    for (let i = 0; i < 5; i++) b += `<circle cx="150" cy="${112 + i * 20}" r="1.6" fill="${accent}"/>`;
  }
  if (back) b += `<path d="M150 76 V${g.waistY + 8}" stroke="${shade(color, -0.3)}" stroke-width="1.2" stroke-dasharray="1.5 2.5" opacity=".65"/>`;

  // waist seam for dresses
  if (kind === 'dress' || kind === 'gown') {
    b += `<path d="M${150 - g.ww - 1} ${g.waistY} Q150 ${g.waistY + 5} ${150 + g.ww + 1} ${g.waistY}" fill="none" stroke="${shade(color, -0.3)}" stroke-width="1" opacity=".5"/>`;
    if (variant % 3 === 2) {
      b += `<rect x="${150 - g.ww - 1}" y="${g.waistY - 4}" width="${(g.ww + 1) * 2}" height="8" fill="${accent}" opacity=".95"/><rect x="146" y="${g.waistY - 5}" width="8" height="10" fill="${shade(accent, -0.25)}"/>`;
    }
  }
  // side slits for kurti
  if (kind === 'kurti') {
    b += `<path d="M${150 - g.hw + 3} ${g.hemY - 36} L${150 - g.hw - 1} ${g.hemY}" stroke="${shade(color, -0.35)}" stroke-width="1" opacity=".5"/><path d="M${150 + g.hw - 3} ${g.hemY - 36} L${150 + g.hw + 1} ${g.hemY}" stroke="${shade(color, -0.35)}" stroke-width="1" opacity=".5"/>`;
  }

  // dupatta
  if (kind === 'threepiece' && !back) {
    const dc = spec.accent && spec.accent !== GOLD ? spec.accent : shade(color, 0.28);
    const dg = `M${150 - g.sw + 2} 82 C${150 - 20} 116 ${150 + 36} 150 ${150 + 62} 226 L${150 + 62} 330 L${150 + 38} 330 L${150 + 38} 232 C${150 + 20} 176 ${150 - 20} 142 ${150 - g.sw - 8} 100 Z`;
    b += `<path d="${dg}" fill="${dc}" opacity=".96"/><path d="M${150 + 38} 326 H${150 + 62}" stroke="${accent}" stroke-width="3"/>`;
    b += `<path d="${dg}" fill="none" stroke="${shade(dc, -0.22)}" stroke-width=".8" opacity=".6"/>`;
  }
  if (kind === 'threepiece' && back) {
    // folded dupatta draped over the arm
    b += `<path d="M${150 - 70} 120 Q${150 - 84} 170 ${150 - 62} 222 L${150 - 40} 220 Q${150 - 58} 170 ${150 - 48} 128 Z" fill="${shade(color, 0.28)}" opacity=".95"/>`;
  }

  void detail;
  return { defs: clip + grad + blur + pat, body: b };
}

// ── backgrounds ──────────────────────────────────────────────
function wall(uid: string, bg: string, w = 300, h = 400): string {
  const hi = shade(bg, 0.45);
  return (
    `<defs><radialGradient id="${uid}w" gradientUnits="userSpaceOnUse" cx="${w / 2}" cy="${h * 0.36}" r="${h * 0.85}"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs>` +
    `<rect x="-300" y="-300" width="${w + 600}" height="${h + 600}" fill="url(#${uid}w)"/>`
  );
}

// ── other kinds ──────────────────────────────────────────────
function fabricSvg(spec: ArtSpec, uid: string): string {
  const c = spec.color;
  const accent = spec.accent ?? GOLD;
  const p = spec.pattern ?? 'plain';
  const defs = patternDef(`${uid}p`, p === 'plain' ? 'stripe' : p, c, accent, 1.5);
  const folds = [60, 130, 205, 275, 340]
    .map(
      (y, i) =>
        `<path d="M-10 ${y} Q80 ${y + (i % 2 ? 36 : -30)} 160 ${y + 6} T320 ${y + (i % 2 ? -20 : 22)}" fill="none" stroke="${shade(c, i % 2 ? 0.35 : -0.28)}" stroke-width="${i % 2 ? 22 : 16}" opacity="${i % 2 ? 0.1 : 0.12}" stroke-linecap="round"/>`
    )
    .join('');
  return (
    `<defs>${defs}<linearGradient id="${uid}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c, 0.12)}"/><stop offset="1" stop-color="${shade(c, -0.14)}"/></linearGradient></defs>` +
    `<rect width="300" height="400" fill="url(#${uid}g)"/>` +
    (p === 'plain' ? '' : `<rect width="300" height="400" fill="url(#${uid}p)"/>`) +
    folds +
    `<path d="M0 0 H300" stroke="${shade(c, 0.4)}" stroke-width="1" opacity=".4"/>`
  );
}

function tapeSvg(spec: ArtSpec, uid: string): string {
  const bg = spec.bg ?? '#ece1cf';
  const tape = spec.color;
  const ink = '#252525';
  const d = 'M-30 380 C40 270 110 360 150 240 S250 130 330 40';
  return (
    wall(uid, bg) +
    `<path d="${d}" fill="none" stroke="#1c1a18" stroke-width="46" opacity=".13" transform="translate(7 12)"/>` +
    `<path d="${d}" fill="none" stroke="${tape}" stroke-width="44"/>` +
    `<path d="${d}" fill="none" stroke="${ink}" stroke-width="14" stroke-dasharray="1.3 9.4" opacity=".7" transform="translate(0 15)"/>` +
    `<path d="${d}" fill="none" stroke="${ink}" stroke-width="24" stroke-dasharray="1.5 47" opacity=".8" transform="translate(0 10)"/>` +
    `<path d="${d}" fill="none" stroke="${shade(tape, 0.5)}" stroke-width="1.2" transform="translate(0 -20)" opacity=".8"/>` +
    `<path d="${d}" fill="none" stroke="${shade(tape, -0.25)}" stroke-width="1.2" transform="translate(0 20)" opacity=".5"/>`
  );
}

function spoolsSvg(spec: ArtSpec, uid: string): string {
  const bg = spec.bg ?? '#e8dccb';
  const cols = [spec.color, spec.accent ?? '#b98787', '#d6be9c', '#2f2d2b', '#f0e9dc'];
  const pos: Array<[number, number, number]> = [
    [100, 250, 1.75],
    [200, 270, 1.6],
    [150, 140, 1.4],
    [232, 130, 1.1],
    [64, 138, 1.05],
  ];
  let s = wall(uid, bg);
  pos.forEach(([x, y, k], i) => {
    const c = cols[i % cols.length];
    const w = 40 * k;
    const h = 62 * k;
    s += `<g transform="translate(${x - w / 2} ${y - h / 2})">`;
    s += `<ellipse cx="${w / 2 + 6}" cy="${h + 8}" rx="${w * 0.7}" ry="5" fill="#1c1a18" opacity=".14"/>`;
    s += `<rect x="-4" y="0" width="${w + 8}" height="${7 * k}" rx="1.5" fill="#e9dfcc" stroke="#c8baa0" stroke-width=".6"/>`;
    s += `<rect x="0" y="${7 * k}" width="${w}" height="${h - 14 * k}" fill="${c}"/>`;
    s += `<rect x="0" y="${7 * k}" width="${w}" height="${h - 14 * k}" fill="none" stroke="${shade(c, -0.25)}" stroke-width=".6" stroke-dasharray="1 2.2" opacity=".8"/>`;
    s += `<rect x="${w * 0.12}" y="${7 * k}" width="${w * 0.14}" height="${h - 14 * k}" fill="#fff" opacity=".16"/>`;
    s += `<rect x="-4" y="${h - 7 * k}" width="${w + 8}" height="${7 * k}" rx="1.5" fill="#e9dfcc" stroke="#c8baa0" stroke-width=".6"/>`;
    s += `</g>`;
  });
  s += `<path d="M20 352 L280 300" stroke="#8d8479" stroke-width="1.6"/><ellipse cx="280" cy="300" rx="2.2" ry="3.4" fill="none" stroke="#8d8479" stroke-width="1"/>`;
  return s;
}

function railGarments(uid: string, specs: ArtSpec[], x0: number, y: number, scale: number, gap: number): { defs: string; body: string } {
  let defs = '';
  let body = '';
  specs.forEach((sp, i) => {
    const id = `${uid}${i}`;
    const gm = garment(sp, id);
    defs += gm.defs;
    body += `<g transform="translate(${n1(x0 + i * gap)} ${y}) scale(${scale})">${gm.body}</g>`;
  });
  return { defs, body };
}

function railSvg(spec: ArtSpec, uid: string): string {
  const bg = spec.bg ?? '#e7dccb';
  const base = spec.color;
  const specs: ArtSpec[] = [
    { kind: 'kurti', color: base, accent: GOLD, variant: 1, pattern: 'plain' },
    { kind: 'dress', color: spec.accent ?? '#b98787', variant: 2, pattern: 'plain' },
    { kind: 'threepiece', color: '#d7c5a5', accent: '#b98787', variant: 3, pattern: 'dots' },
  ];
  const r = railGarments(uid, specs, -40, 40, 0.68, 90);
  return (
    wall(uid, bg) +
    `<defs>${r.defs}</defs>` +
    r.body +
    `<rect x="-20" y="62" width="340" height="3.4" fill="${BRASS}"/><rect x="-20" y="65" width="340" height="2" fill="#000" opacity=".08"/>`
  );
}

// ── public API ───────────────────────────────────────────────
const cache = new Map<string, string>();

export function renderArt(spec: ArtSpec): string {
  const key = JSON.stringify(spec);
  const hit = cache.get(key);
  if (hit) return hit;
  const uid = 'a' + hash(key);
  const bg = spec.bg ?? '#ece3d5';
  const view = spec.view ?? 'front';
  let vb = '0 0 300 400';
  let inner = '';

  switch (spec.kind) {
    case 'fabric':
      inner = fabricSvg(spec, uid);
      break;
    case 'tape':
      inner = tapeSvg(spec, uid);
      break;
    case 'spools':
      inner = spoolsSvg(spec, uid);
      break;
    case 'rail':
      inner = railSvg(spec, uid);
      break;
    default: {
      if (view === 'fabric') {
        inner = fabricSvg({ ...spec, kind: 'fabric' }, uid);
        break;
      }
      const g = garment(spec, uid);
      inner = wall(uid, bg) + `<defs>${g.defs}</defs>` + g.body;
      const crop: Record<string, string> = {
        kurti: '28 8 244 325',
        dress: '14 8 272 363',
        gown: '2 14 296 395',
        threepiece: '12 8 276 368',
      };
      vb = crop[spec.kind] ?? vb;
      if (view === 'detail') vb = '56 36 190 253';
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" role="img" aria-hidden="true">${inner}</svg>`;
  cache.set(key, svg);
  return svg;
}

/** Wide cinematic hero scene (16:10) – three garments on a brass rail under an arch of light */
export function renderHero(theme: 'light' | 'dark' = 'light'): string {
  const key = 'hero-' + theme;
  const hit = cache.get(key);
  if (hit) return hit;
  const dark = theme === 'dark';
  const bg = dark ? '#2b2724' : '#e9dfd0';
  const arch = dark ? '#3a3531' : '#f4eee4';
  const arch2 = dark ? '#322d29' : '#efe6d8';
  const floor = dark ? '#211e1c' : '#dccdb6';
  const specs: ArtSpec[] = [
    { kind: 'gown', color: '#b98787', accent: GOLD, variant: 2, pattern: 'plain' },
    { kind: 'threepiece', color: '#efe5d4', accent: '#c4a77a', variant: 1, pattern: 'jacquard' },
    { kind: 'dress', color: '#2f2c2a', accent: GOLD, variant: 4, pattern: 'plain' },
  ];
  const r = railGarments('h', specs, 10, 70, 1.45, 300);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid meet" width="100%" height="100%" style="overflow:visible" role="img" aria-hidden="true">` +
    `<defs>${r.defs}<radialGradient id="hglow" gradientUnits="userSpaceOnUse" cx="500" cy="250" r="760"><stop offset="0" stop-color="${shade(bg, dark ? 0.12 : 0.5)}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs>` +
    `<rect x="-3000" y="-3000" width="7000" height="7000" fill="url(#hglow)"/>` +
    `<path d="M150 800 V330 Q150 90 400 90 Q650 90 650 330 V800 Z" fill="${arch}"/>` +
    `<path d="M210 800 V340 Q210 150 400 150 Q590 150 590 340 V800 Z" fill="${arch2}"/>` +
    `<path d="M700 0 L860 0 L760 800 L560 800 Z" fill="#fff" opacity="${dark ? 0.03 : 0.22}"/>` +
    `<rect x="-3000" y="690" width="7000" height="3000" fill="${floor}"/>` +
    `<rect x="-3000" y="688" width="7000" height="3" fill="#000" opacity=".06"/>` +
    `<rect x="40" y="118" width="920" height="6" fill="${BRASS}"/><rect x="40" y="124" width="920" height="3" fill="#000" opacity=".1"/>` +
    `<rect x="36" y="100" width="10" height="40" fill="${BRASS}"/><rect x="954" y="100" width="10" height="40" fill="${BRASS}"/>` +
    r.body +
    `</svg>`;
  cache.set(key, svg);
  return svg;
}
