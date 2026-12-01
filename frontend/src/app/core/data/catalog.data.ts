import { ArtKind, ArtPattern, ArtSpec, ArtView } from '../../shared/ui/art';
import { Category, ColorOpt, Design, Fabric, Product, Review } from '../models/models';

const BG = ['#ece3d5', '#e8d9d3', '#e5d8c3', '#ddd5c9', '#e6ded2'];
const col = (name: string, hex: string): ColorOpt => ({ name, hex });
export const COLORS = {
  rose: col('Muted Rose', '#b98787'),
  blush: col('Blush', '#d9b3ad'),
  ivory: col('Ivory', '#efe5d4'),
  sage: col('Sage', '#7e8f78'),
  olive: col('Olive', '#6d7f6a'),
  charcoal: col('Charcoal', '#2f2c2a'),
  navy: col('Midnight', '#3c4a5c'),
  teal: col('Deep Teal', '#4f6b6b'),
  burgundy: col('Burgundy', '#7a2f3a'),
  mauve: col('Mauve', '#8b6b7f'),
  camel: col('Camel', '#c4a47a'),
  powder: col('Powder Blue', '#9fb3c0'),
  terracotta: col('Terracotta', '#b5694f'),
  plum: col('Plum', '#5b3a52'),
  champagne: col('Champagne', '#d6be9c'),
  emerald: col('Emerald', '#2f5d50'),
  lilac: col('Lilac', '#b7a9c7'),
  mustard: col('Mustard', '#c99a3b'),
};
export const PALETTE: ColorOpt[] = Object.values(COLORS);

// ── Categories ───────────────────────────────────────────────
export const CATEGORIES: Category[] = [
  { id: 'three-piece', name: "Women's Three Piece", tagline: 'Kameez, trouser & dupatta, as one considered set', art: { kind: 'threepiece', color: '#d7c5a5', accent: '#b98787', variant: 1, pattern: 'jacquard', bg: BG[0], photo: 'categories/three-piece', pool: 'three-piece', poolIdx: 0 }, link: '/shop?category=three-piece' },
  { id: 'kurti', name: 'Kurti', tagline: 'Everyday elegance, cut for movement', art: { kind: 'kurti', color: '#b98787', accent: '#d6be9c', variant: 2, bg: BG[1], photo: 'categories/kurti', pool: 'kurti', poolIdx: 0 }, link: '/shop?category=kurti' },
  { id: 'dress', name: "Women's Dresses", tagline: 'Silhouettes that move with you', art: { kind: 'dress', color: '#3c4a5c', accent: '#d6be9c', variant: 2, bg: BG[2], photo: 'categories/dress', pool: 'dress', poolIdx: 0 }, link: '/shop?category=dress' },
  { id: 'custom', name: 'Custom-made Outfits', tagline: 'Measured at your home, made in our atelier', art: { kind: 'tape', color: '#f1e8d6', bg: '#e8dccb', photo: 'categories/custom' }, link: '/custom-tailoring' },
  { id: 'seasonal', name: 'Seasonal Collections', tagline: 'Eid, winter & wedding season edits', art: { kind: 'kurti', color: '#5b3a52', accent: '#d6be9c', variant: 3, pattern: 'jacquard', bg: BG[3], photo: 'categories/seasonal', pool: 'kurti', poolIdx: 4 }, link: '/shop?category=seasonal' },
  { id: 'premium', name: 'Premium Collection', tagline: 'Hand-finished pieces for occasions that matter', art: { kind: 'gown', color: '#7a2f3a', accent: '#d6be9c', variant: 1, pattern: 'jacquard', bg: BG[1], photo: 'categories/premium', pool: 'gown,dress', poolIdx: 0 }, link: '/shop?category=premium' },
];

// ── Products ─────────────────────────────────────────────────
type Flag = 'N' | 'B' | '';
// name, category, collection, kind, colours, pattern, price, discount%, fabric, variant, flag, occasion, style
type Row = [string, Product['category'], Product['collection'] | '', ArtKind, ColorOpt[], ArtPattern, number, number, string, number, Flag, string, string];

const C = COLORS;
const ROWS: Row[] = [
  ['Noor Jacquard Three Piece', 'three-piece', '', 'threepiece', [C.champagne, C.rose, C.sage], 'jacquard', 6450, 0, 'Jacquard cotton blend', 1, 'B', 'Festive', 'Classic'],
  ['Meher Embroidered Cotton Three Piece', 'three-piece', '', 'threepiece', [C.ivory, C.powder, C.blush], 'floral', 4850, 10, 'Cotton lawn', 2, 'N', 'Everyday', 'Contemporary'],
  ['Shanti Block-Print Three Piece', 'three-piece', '', 'threepiece', [C.terracotta, C.olive, C.navy], 'check', 3950, 0, 'Hand-block cotton', 0, '', 'Everyday', 'Classic'],
  ['Anaya Chiffon Three Piece', 'three-piece', 'seasonal', 'threepiece', [C.lilac, C.blush, C.teal], 'dots', 7950, 15, 'Chiffon with lining', 3, 'N', 'Eid', 'Festive'],
  ['Rupa Linen Co-ord Set', 'three-piece', '', 'threepiece', [C.camel, C.ivory, C.charcoal], 'stripe', 5250, 0, 'Linen blend', 2, '', 'Office', 'Minimal'],
  ['Zara Georgette Party Three Piece', 'three-piece', 'premium', 'threepiece', [C.burgundy, C.emerald, C.plum], 'jacquard', 12900, 0, 'Georgette, hand embroidery', 1, 'B', 'Party', 'Festive'],

  ['Mishti Rose Cotton Kurti', 'kurti', '', 'kurti', [C.rose, C.ivory, C.sage], 'plain', 1850, 0, 'Soft cotton', 0, 'B', 'Everyday', 'Minimal'],
  ['Tanvi Floral Kurti', 'kurti', '', 'kurti', [C.olive, C.blush, C.navy], 'floral', 2250, 12, 'Cotton lawn', 1, 'N', 'Everyday', 'Contemporary'],
  ['Shimul Chikankari Kurti', 'kurti', '', 'kurti', [C.ivory, C.powder, C.rose], 'jacquard', 3450, 0, 'Mulmul, chikan hand work', 3, 'B', 'Eid', 'Classic'],
  ['Aisha Pintuck Kurti', 'kurti', '', 'kurti', [C.ivory, C.camel, C.teal], 'stripe', 2650, 0, 'Cotton voile', 2, '', 'Office', 'Minimal'],
  ['Lavender Mulmul Kurti', 'kurti', '', 'kurti', [C.lilac, C.rose, C.sage], 'plain', 2950, 8, 'Mulmul', 1, 'N', 'Everyday', 'Minimal'],
  ['Winter Velvet Kurti', 'kurti', 'seasonal', 'kurti', [C.plum, C.emerald, C.burgundy], 'jacquard', 4950, 0, 'Velvet with brocade yoke', 3, 'N', 'Winter wedding', 'Festive'],

  ['Selene Midi Dress', 'dress', '', 'dress', [C.navy, C.rose, C.ivory], 'plain', 4250, 0, 'Crepe', 2, 'B', 'Office', 'Minimal'],
  ['Aurora Evening Dress', 'dress', 'premium', 'dress', [C.charcoal, C.burgundy, C.emerald], 'plain', 8950, 0, 'Satin crepe', 4, 'N', 'Party', 'Contemporary'],
  ['Noir Wrap Dress', 'dress', '', 'dress', [C.charcoal, C.terracotta, C.sage], 'plain', 3750, 10, 'Viscose', 2, '', 'Everyday', 'Contemporary'],
  ['Mira A-line Dress', 'dress', '', 'dress', [C.blush, C.powder, C.ivory], 'dots', 3450, 0, 'Cotton blend', 5, 'B', 'Everyday', 'Classic'],
  ['Elara Pleated Dress', 'dress', 'seasonal', 'dress', [C.mustard, C.teal, C.mauve], 'stripe', 4650, 0, 'Pleated georgette', 1, 'N', 'Eid', 'Festive'],
  ['Cleo Shirt Dress', 'dress', '', 'dress', [C.ivory, C.camel, C.navy], 'check', 3950, 18, 'Poplin', 3, '', 'Office', 'Minimal'],

  ['Maharani Katan Gown', 'dress', 'premium', 'gown', [C.burgundy, C.emerald, C.plum], 'jacquard', 24900, 0, 'Silk katan', 1, 'B', 'Wedding guest', 'Classic'],
  ['Aranya Jamdani Gown', 'dress', 'premium', 'gown', [C.champagne, C.rose, C.teal], 'floral', 28500, 0, 'Jamdani-inspired weave', 0, 'N', 'Wedding guest', 'Classic'],
  ['Rajkonya Zardozi Anarkali', 'dress', 'premium', 'gown', [C.plum, C.charcoal, C.burgundy], 'jacquard', 32900, 0, 'Velvet, zardozi work', 2, '', 'Wedding', 'Festive'],
  ['Pushpa Organza Gown', 'dress', 'premium', 'gown', [C.blush, C.lilac, C.champagne], 'dots', 19900, 12, 'Organza, satin lining', 2, 'N', 'Party', 'Contemporary'],

  ['Eid Festive Georgette Kurti', 'kurti', 'seasonal', 'kurti', [C.rose, C.mustard, C.teal], 'floral', 3850, 0, 'Georgette', 3, 'B', 'Eid', 'Festive'],
  ['Hemonto Wool-blend Three Piece', 'three-piece', 'seasonal', 'threepiece', [C.camel, C.olive, C.navy], 'check', 7450, 0, 'Wool blend', 2, '', 'Winter', 'Classic'],
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const DESC: Record<Product['category'], string> = {
  'three-piece': 'A complete set — kameez, trouser and dupatta — tailored to sit cleanly at the shoulder and fall softly through the hem. Finished in our own factory with French seams and a hand-pressed dupatta edge.',
  kurti: 'Cut on a relaxed straight line with side slits for ease of movement. Pre-washed fabric, reinforced seams and a lined yoke so it keeps its shape wash after wash.',
  dress: 'A considered silhouette with a fitted bodice and a skirt that moves. Fully lined, with a concealed side zip and a deep hem so it hangs beautifully.',
};

/** Fallback photo pool for a garment kind (public/photos/pool/<name>/) */
const POOL_FOR: Record<ArtKind, string> = { kurti: 'kurti', dress: 'dress', gown: 'gown,dress', threepiece: 'three-piece', fabric: 'fabric', tape: '', spools: '', rail: '' };
const poolCount: Record<string, number> = {};

export const PRODUCTS: Product[] = ROWS.map((r, i) => {
  const [name, category, coll, kind, colors, pattern, price, off, fabric, variant, flag, occasion, style] = r;
  const pool = POOL_FOR[kind];
  const poolIdx = (poolCount[pool] = (poolCount[pool] ?? -1) + 1);
  const compareAt = off ? Math.round(price / (1 - off / 100) / 50) * 50 : undefined;
  const sizes = SIZES;
  const soldOut = i % 4 === 0 ? ['XXL'] : i % 7 === 0 ? ['XS', 'XXL'] : [];
  const month = 9 + Math.floor(i / 8);
  return {
    id: `P${String(1001 + i)}`,
    sku: `DF-${category === 'three-piece' ? 'TP' : category === 'kurti' ? 'KU' : 'DR'}-${String(2400 + i * 7)}`,
    slug: slug(name),
    name,
    category,
    collection: coll || undefined,
    price: compareAt ? price : price,
    compareAt,
    sizes,
    soldOut,
    colors,
    fabric,
    fabricDetail: `${fabric}. Breathable, pre-shrunk and colour-fast. Suited to Bangladesh's climate — comfortable from morning to evening.`,
    description: DESC[category],
    care: ['Dry clean recommended for embroidered pieces', 'Gentle hand wash in cold water for plain fabrics', 'Do not bleach · Iron on reverse at low heat', 'Store hung or folded in a breathable cover'],
    stock: 4 + ((i * 13) % 46),
    rating: Math.round((4.2 + ((i * 7) % 8) / 10) * 10) / 10,
    reviews: 12 + ((i * 17) % 160),
    isNew: flag === 'N',
    isBest: flag === 'B',
    occasion,
    style,
    art: { kind, color: colors[0].hex, accent: '#d6be9c', variant, pattern, bg: BG[i % BG.length], photo: `products/${slug(name)}/1`, pool, poolIdx: poolIdx + (kind === 'gown' ? 3 : 0) },
    createdAt: `2026-${String(Math.min(month, 12)).padStart(2, '0')}-${String(1 + ((i * 3) % 27)).padStart(2, '0')}`,
  } as Product;
});

/**
 * Art spec for a product's gallery images. Photo slots (public/photos/products/<slug>/…):
 *   1 front (main)  ·  2 second angle (shown on hover)  ·  3 back  ·  4 fabric close-up
 * A colour-specific shot can be added as products/<slug>/<colour-slug>/1 … 4 and wins when that colour is selected.
 */
export function productViews(p: Product, colorHex?: string): ArtSpec[] {
  const base = { ...p.art, color: colorHex ?? p.art.color };
  const colour = p.colors.find((c) => c.hex === (colorHex ?? p.art.color));
  const cs = colour ? slug(colour.name) : '';
  const names: ArtView[] = ['front', 'detail', 'back', 'fabric'];
  return names.map((view, n) => {
    const key = `products/${p.slug}`;
    const spec: ArtSpec = {
      ...base,
      view,
      photo: `${key}/${n + 1}`,
      photoFirst: cs ? `${key}/${cs}/${n + 1}` : undefined,
      poolIdx: p.art.poolIdx ?? 0,
      poolView: n,
    };
    if (view === 'fabric') return { ...spec, kind: 'fabric', pool: 'fabric', poolView: 0 };
    return spec;
  });
}

export const REVIEWS: Review[] = [
  { name: 'Nusrat J.', rating: 5, date: '2026-11-14', title: 'The fit is exactly right', body: 'The fabric feels far more expensive than the price. Sizing was accurate and the finishing inside the seams is neat. I have already ordered a second colour.', verified: true, fit: 'True to size' },
  { name: 'Farhana A.', rating: 5, date: '2026-10-29', title: 'Beautiful embroidery', body: 'Looks even better in person. The yoke work is delicate and the dupatta has a lovely drape. Delivery to Chattogram took three days.', verified: true, fit: 'True to size' },
  { name: 'Tasnim R.', rating: 4, date: '2026-10-02', title: 'Lovely, slightly long', body: 'I am 5\'2" so I had the hem taken up — the outlet team did it the same day at no charge. Colour matches the photos.', verified: true, fit: 'Runs long' },
  { name: 'Sadia K.', rating: 5, date: '2026-09-18', title: 'Wore it for Eid', body: 'Got so many compliments. Breathable even in the heat, and it did not crease after hours of sitting.', verified: true, fit: 'True to size' },
];

// ── Designs (custom-order gallery) ───────────────────────────
type DRow = [string, Design['category'], string, string, string, string, number, ArtKind, string, number, ArtPattern];
const DROWS: DRow[] = [
  ['Nilima Yoke Kurti', 'kurti', 'Classic', 'Rose', 'Everyday', 'Cotton lawn', 2400, 'kurti', '#b98787', 1, 'plain'],
  ['Shefali Chikan Kurti', 'kurti', 'Classic', 'Ivory', 'Eid', 'Mulmul', 3600, 'kurti', '#efe5d4', 3, 'jacquard'],
  ['Kajol Straight Kurti', 'kurti', 'Minimal', 'Charcoal', 'Office', 'Linen blend', 2800, 'kurti', '#2f2c2a', 2, 'plain'],
  ['Madhabi Floral Kurti', 'kurti', 'Contemporary', 'Sage', 'Everyday', 'Cotton voile', 2600, 'kurti', '#7e8f78', 0, 'floral'],
  ['Rajanigandha Three Piece', 'three-piece', 'Classic', 'Ivory', 'Eid', 'Georgette', 7200, 'threepiece', '#efe5d4', 1, 'jacquard'],
  ['Bakul Printed Three Piece', 'three-piece', 'Contemporary', 'Blue', 'Everyday', 'Cotton', 4400, 'threepiece', '#4f6272', 2, 'check'],
  ['Golap Festive Three Piece', 'three-piece', 'Festive', 'Rose', 'Wedding guest', 'Chiffon', 8900, 'threepiece', '#b98787', 3, 'dots'],
  ['Hasnahena Co-ord', 'three-piece', 'Minimal', 'Camel', 'Office', 'Linen blend', 5600, 'threepiece', '#c4a47a', 0, 'stripe'],
  ['Moyna Wrap Dress', 'dress', 'Contemporary', 'Charcoal', 'Party', 'Crepe', 5200, 'dress', '#2f2c2a', 2, 'plain'],
  ['Shapla Midi Dress', 'dress', 'Minimal', 'Powder', 'Office', 'Poplin', 4800, 'dress', '#9fb3c0', 1, 'plain'],
  ['Joba A-line Dress', 'dress', 'Classic', 'Rose', 'Everyday', 'Cotton blend', 4100, 'dress', '#d9b3ad', 5, 'dots'],
  ['Chameli Pleated Dress', 'dress', 'Festive', 'Mustard', 'Eid', 'Georgette', 6100, 'dress', '#c99a3b', 1, 'stripe'],
  ['Aparajita Gown', 'gown', 'Classic', 'Burgundy', 'Wedding guest', 'Silk katan', 21500, 'gown', '#7a2f3a', 1, 'jacquard'],
  ['Kanchan Zari Gown', 'gown', 'Festive', 'Emerald', 'Wedding', 'Velvet', 26500, 'gown', '#2f5d50', 2, 'jacquard'],
  ['Shiuli Organza Gown', 'gown', 'Contemporary', 'Lilac', 'Party', 'Organza', 17500, 'gown', '#b7a9c7', 2, 'dots'],
  ['Neelkantha Anarkali', 'gown', 'Festive', 'Blue', 'Wedding guest', 'Georgette', 14500, 'gown', '#3c4a5c', 0, 'floral'],
  ['Palash Layered Kurti', 'kurti', 'Festive', 'Terracotta', 'Eid', 'Georgette', 3900, 'kurti', '#b5694f', 3, 'floral'],
  ['Tuberose Three Piece', 'three-piece', 'Classic', 'Lilac', 'Everyday', 'Cotton lawn', 4900, 'threepiece', '#b7a9c7', 2, 'floral'],
];
const dPool: Record<string, number> = {};
export const DESIGNS: Design[] = DROWS.map((r, i) => ({
  id: `DF-D-${1001 + i}`,
  name: r[0],
  category: r[1],
  style: r[2],
  color: r[3],
  occasion: r[4],
  fabric: r[5],
  priceFrom: r[6],
  art: {
    kind: r[7], color: r[8], accent: '#d6be9c', variant: r[9], pattern: r[10], bg: BG[i % BG.length],
    photo: `designs/${`DF-D-${1001 + i}`.toLowerCase()}`, pool: POOL_FOR[r[7]], poolIdx: (dPool[r[7]] = (dPool[r[7]] ?? -1) + 1) + 2,
  },
}));

export const DESIGN_FILTERS = {
  category: [
    { id: 'three-piece', label: 'Three Piece' },
    { id: 'kurti', label: 'Kurti' },
    { id: 'dress', label: 'Dress' },
    { id: 'gown', label: 'Gown & Anarkali' },
  ],
  style: ['Classic', 'Contemporary', 'Festive', 'Minimal'],
  color: ['Rose', 'Ivory', 'Charcoal', 'Sage', 'Blue', 'Burgundy', 'Emerald', 'Lilac', 'Camel', 'Mustard', 'Terracotta', 'Powder'],
  occasion: ['Everyday', 'Office', 'Eid', 'Party', 'Wedding guest', 'Wedding'],
  fabric: ['Cotton lawn', 'Cotton voile', 'Mulmul', 'Linen blend', 'Georgette', 'Chiffon', 'Crepe', 'Silk katan', 'Velvet', 'Organza', 'Poplin', 'Cotton blend', 'Cotton'],
};

// ── Fabrics & customisation ──────────────────────────────────
export const FABRICS: Fabric[] = [
  { id: 'cotton-lawn', name: 'Cotton Lawn', feel: 'Light, crisp, breathable', perMeter: 450, bestFor: 'Everyday kurti & three piece', art: { kind: 'fabric', color: '#d9b3ad', pattern: 'plain', photo: 'fabrics/cotton-lawn', pool: 'fabric', poolIdx: 0 } },
  { id: 'linen', name: 'Linen Blend', feel: 'Textured, airy, relaxed', perMeter: 780, bestFor: 'Office & co-ord sets', art: { kind: 'fabric', color: '#c4a47a', pattern: 'stripe', photo: 'fabrics/linen', pool: 'fabric', poolIdx: 1 } },
  { id: 'mulmul', name: 'Mulmul', feel: 'Whisper-soft, fine weave', perMeter: 620, bestFor: 'Chikankari & summer wear', art: { kind: 'fabric', color: '#efe5d4', pattern: 'plain', photo: 'fabrics/mulmul', pool: 'fabric', poolIdx: 2 } },
  { id: 'georgette', name: 'Georgette', feel: 'Fluid, light drape', perMeter: 920, bestFor: 'Eid & festive three piece', art: { kind: 'fabric', color: '#b98787', pattern: 'dots', accent: '#f3e6d0', photo: 'fabrics/georgette', pool: 'fabric', poolIdx: 3 } },
  { id: 'chiffon', name: 'Chiffon', feel: 'Sheer, floaty', perMeter: 980, bestFor: 'Dupatta & layered styles', art: { kind: 'fabric', color: '#b7a9c7', pattern: 'plain', photo: 'fabrics/chiffon', pool: 'fabric', poolIdx: 4 } },
  { id: 'katan', name: 'Silk Katan', feel: 'Rich, structured, lustrous', perMeter: 3200, bestFor: 'Wedding & premium gowns', art: { kind: 'fabric', color: '#7a2f3a', pattern: 'jacquard', photo: 'fabrics/katan', pool: 'fabric', poolIdx: 5 } },
  { id: 'velvet', name: 'Velvet', feel: 'Deep pile, winter weight', perMeter: 1850, bestFor: 'Winter wedding wear', art: { kind: 'fabric', color: '#5b3a52', pattern: 'plain', photo: 'fabrics/velvet', pool: 'fabric', poolIdx: 6 } },
  { id: 'jamdani', name: 'Jamdani-inspired Weave', feel: 'Fine, woven motif', perMeter: 2600, bestFor: 'Signature occasion pieces', art: { kind: 'fabric', color: '#d6be9c', pattern: 'floral', accent: '#b98787', photo: 'fabrics/jamdani', pool: 'fabric', poolIdx: 7 } },
];

export const NECKLINES = ['Round', 'V-neck', 'Square / Boat'];
export const SLEEVES = ['Sleeveless', 'Short', 'Three-quarter', 'Full sleeve'];
export const LENGTHS = ['Knee length', 'Mid-calf', 'Ankle length', 'Floor length'];

// ── Content ──────────────────────────────────────────────────
export const TESTIMONIALS = [
  { name: 'Nusrat Jahan', place: 'Gulshan, Dhaka', quote: 'Someone came to my home, measured me with so much care, and the kurtis arrived fitting like I had stood in the atelier. I will not buy off-the-rack tailoring again.', item: 'Custom kurti set' },
  { name: 'Farhana Akter', place: 'Uttara, Dhaka', quote: 'I was nervous about a stranger taking my measurements. The visit was with a polite, trained woman, my approval was taken on the form, and it was done in twenty minutes.', item: 'Custom three piece' },
  { name: 'Tasnim Rahman', place: 'Dhanmondi, Dhaka', quote: 'The Jamuna Future Park outlet is lovely, but honestly the online booking is what won me. I chose the design, the fabric and the slot in one sitting.', item: 'Premium gown' },
  { name: 'Sadia Karim', place: 'Mirpur, Dhaka', quote: 'Delivered a day before Eid, packed beautifully. The embroidery is finer than what I paid for.', item: 'Festive georgette' },
];

export const FAQS = [
  { q: 'How does the home measurement service work?', a: 'Book a slot online and choose your design. A verified female measurement specialist visits you at the chosen time, takes your measurements, and you approve them on the spot before they are sent to our factory.' },
  { q: 'Who will visit my home?', a: 'Only verified female team members are assigned to home visits. You will see her name before the visit and can request a different time if needed. Staff never share personal phone numbers — calls are routed through the Dola Fashion line.' },
  { q: 'How much does home measurement cost?', a: 'The service charge is ৳500 within Dhaka and it is adjusted against your order total when you place a custom order. Outlet measurement and re-use of saved measurements are free.' },
  { q: 'How long does a custom outfit take?', a: 'Most custom outfits are ready in 10–14 working days after measurement approval. Premium and hand-embroidered pieces take 18–25 days. You can track every production stage from your account.' },
  { q: 'Can I reuse my measurements for a later order?', a: 'Yes. Your approved measurements are saved as a profile (for example Regular Fit or Special Occasion Fit). Every update creates a new version so nothing is overwritten.' },
  { q: 'What if the fit is not right?', a: 'Every custom piece includes one free alteration within 7 days of delivery. Alteration requests can be raised from your account.' },
  { q: 'Which payment methods do you accept?', a: 'Cash on delivery, bKash, Nagad, cards and bank transfer. Custom orders can be confirmed with a partial advance and the balance paid on delivery.' },
  { q: 'Do you deliver outside Dhaka?', a: 'Yes, nationwide. Dhaka deliveries typically take 1–2 days and the rest of Bangladesh 3–5 days. Home measurement is currently available in selected Dhaka areas.' },
  { q: 'Can I return or exchange a ready-made product?', a: 'Ready-made items can be exchanged within 7 days if unworn and tagged. Custom-made garments are made for you, so they are covered by free alteration instead of returns.' },
  { q: 'Is my measurement data private?', a: 'Measurements are personal data. They are encrypted, visible only to you, the assigned staff member for the duration of the task, and the production team making your garment.' },
];

export const BLOG = [
  { slug: 'how-to-choose-the-right-fit', title: 'How to choose the right fit for your body shape', cat: 'Fit guide', date: '2026-11-18', read: 5, art: { kind: 'tape', color: '#f1e8d6', bg: '#e8dccb' , photo: 'blog/how-to-choose-the-right-fit' } as ArtSpec, excerpt: 'Slim, regular or loose — what each really means on a kurti, and how to tell your tailor what you want.', body: ['Fit is a conversation between your body, the garment and how you move through the day. A slim fit follows the line of the torso closely and suits structured fabrics; a regular fit leaves roughly two inches of ease at the bust and hip; a loose fit is relaxed and best in fluid fabrics like georgette or mulmul.', 'When you book a home measurement, our specialist will ask you to choose a fit preference. You can save several profiles — one for everyday wear and another for occasions where you want a closer line.', 'If you are between sizes, choose the fit for the fabric: stretch-free cottons benefit from a little more ease; crepe and viscose drape well closer to the body.'] },
  { slug: 'eid-colour-guide', title: 'The Eid colour guide: what to wear this season', cat: 'Style', date: '2026-11-05', read: 4, art: { kind: 'dress', color: '#c99a3b', variant: 1, pattern: 'stripe', bg: '#e8d9d3' , photo: 'blog/eid-colour-guide', pool: 'dress', poolIdx: 2 } as ArtSpec, excerpt: 'Muted rose, sage, champagne — a quiet palette that photographs beautifully and flatters every skin tone.', body: ['Festive does not have to mean loud. This season we are leaning into muted rose, sage and champagne — tones that look rich in natural light and pair easily with traditional jewellery.', 'Pick one statement element — embroidery on the yoke, a jacquard dupatta, a gold hem band — and keep everything else calm.'] },
  { slug: 'caring-for-chikankari', title: 'Caring for chikankari and hand embroidery', cat: 'Care', date: '2026-10-21', read: 3, art: { kind: 'kurti', color: '#efe5d4', variant: 3, pattern: 'jacquard', bg: '#e5d8c3' , photo: 'blog/caring-for-chikankari', pool: 'kurti', poolIdx: 2 } as ArtSpec, excerpt: 'Simple habits that keep hand-worked garments looking new for years.', body: ['Hand embroidery is delicate. Wash gently in cold water with a mild detergent, never wring, and dry in shade. Iron on the reverse over a soft towel.', 'Store embroidered pieces folded in muslin rather than plastic so the fabric can breathe.'] },
  { slug: 'fabrics-for-bangladesh-summers', title: 'Fabrics that work in a Bangladesh summer', cat: 'Fabric', date: '2026-10-08', read: 4, art: { kind: 'fabric', color: '#b98787', pattern: 'dots', accent: '#f3e6d0' , photo: 'blog/fabrics-for-bangladesh-summers', pool: 'fabric', poolIdx: 3 } as ArtSpec, excerpt: 'Cotton lawn, mulmul and linen blends — and why weave matters more than fibre alone.', body: ['In heat and humidity you want a fabric that moves air. Cotton lawn and mulmul have an open, fine weave; linen blends add texture without trapping heat.', 'Avoid heavy synthetics for long days. If you love georgette, choose a lined version in a lighter weight.'] },
  { slug: 'what-to-expect-home-measurement', title: 'What to expect from a home measurement visit', cat: 'Service', date: '2026-09-27', read: 3, art: { kind: 'spools', color: '#b98787', bg: '#e8dccb' , photo: 'blog/what-to-expect-home-measurement' } as ArtSpec, excerpt: 'From booking to approval — a plain-language walk through the visit.', body: ['Your specialist calls to confirm, arrives at the chosen slot, and takes around twenty to thirty minutes. She records the measurements on a digital form which you review and approve on the spot.', 'Wear fitted, light clothing if you can. You can reuse the saved measurements for future orders.'] },
  { slug: 'styling-a-dupatta', title: 'Five ways to style a dupatta', cat: 'Style', date: '2026-09-11', read: 3, art: { kind: 'threepiece', color: '#d7c5a5', accent: '#b98787', variant: 1, pattern: 'jacquard', bg: '#ece3d5' , photo: 'blog/styling-a-dupatta', pool: 'three-piece', poolIdx: 2 } as ArtSpec, excerpt: 'Drape, pin, layer — small changes that change the whole outfit.', body: ['A dupatta frames the outfit. Try the classic shoulder drape for daytime, a single-side pin for events, or a loose neck loop for a relaxed, modern look.'] },
];

export const POLICIES: Record<string, { title: string; updated: string; sections: Array<{ h: string; p: string }> }> = {
  privacy: {
    title: 'Privacy Policy',
    updated: '1 December 2026',
    sections: [
      { h: 'What we collect', p: 'Contact details, delivery addresses, order history and — for custom garments — body measurements. Measurements are treated as sensitive personal data.' },
      { h: 'How measurements are protected', p: 'Measurement values are stored encrypted, shown only to you, the staff member assigned to your appointment (for that task only), and the production team making your garment.' },
      { h: 'Staff privacy', p: 'Staff personal phone numbers are never shown to customers. Calls and messages are routed through Dola Fashion numbers.' },
      { h: 'Payments', p: 'Card and mobile-wallet details are handled by the payment provider. Dola Fashion never stores card numbers.' },
      { h: 'Your choices', p: 'You may view, correct or request deletion of your data from your account or by contacting support.' },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: '1 December 2026',
    sections: [
      { h: 'Orders', p: 'An order is confirmed once payment (or a custom-order advance) is received or cash-on-delivery is accepted.' },
      { h: 'Custom orders', p: 'Custom garments are made to your approved measurements and design. Changes after production starts may incur additional charges.' },
      { h: 'Pricing', p: 'All prices are in Bangladeshi Taka (BDT) and include applicable VAT unless stated.' },
      { h: 'Home measurement', p: 'Visits are performed by verified female staff. Please make sure an adult is available at the address at the chosen time.' },
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    updated: '1 December 2026',
    sections: [
      { h: 'Ready-made products', p: 'Exchange within 7 days of delivery if the item is unworn, unwashed and has its tags. Refunds are issued to the original payment method for faulty or incorrect items.' },
      { h: 'Custom-made garments', p: 'Because each piece is made for you, custom garments are not returnable. One free alteration is included within 7 days of delivery.' },
      { h: 'How to request', p: 'Raise a return, exchange or alteration request from My Account → Return & Exchange.' },
    ],
  },
  delivery: {
    title: 'Delivery Policy',
    updated: '1 December 2026',
    sections: [
      { h: 'Delivery times', p: 'Dhaka: 1–2 working days. Outside Dhaka: 3–5 working days. Custom orders ship after quality check and packaging.' },
      { h: 'Charges', p: 'Dhaka ৳80 · Outside Dhaka ৳130. Free delivery on orders above ৳5,000.' },
      { h: 'Tracking', p: 'You can follow every order — including each factory stage for custom pieces — from My Account → Order Tracking.' },
    ],
  },
};
