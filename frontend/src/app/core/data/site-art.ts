import { ArtSpec } from '../../shared/ui/art';

/**
 * Site-level imagery (not tied to a single product). Each entry names the photo slot a real
 * image should be dropped into: public/photos/<photo>.jpg|webp|png.
 * `pool` lets garment slots fall back to the shared category photos until a dedicated shot exists.
 */
const s = (a: ArtSpec): ArtSpec => a;

export const SITE_ART = {
  tailoring: s({ kind: 'gown', color: '#7a2f3a', variant: 1, pattern: 'jacquard', accent: '#d6be9c', bg: '#e8d9d3', photo: 'site/tailoring', pool: 'gown,dress', poolIdx: 1 }),
  tape: s({ kind: 'tape', color: '#f1e8d6', bg: '#e8dccb', photo: 'site/tape' }),
  fabric: s({ kind: 'fabric', color: '#d6be9c', pattern: 'jacquard', accent: '#b98787', photo: 'site/fabric', pool: 'fabric', poolIdx: 1 }),
  factory: s({ kind: 'spools', color: '#b98787', bg: '#e8dccb', photo: 'site/factory' }),
  outlet: s({ kind: 'rail', color: '#6d7f6a', accent: '#b98787', bg: '#e7dccb', photo: 'site/outlet' }),
  about: s({ kind: 'rail', color: '#b98787', bg: '#e8dcc9', photo: 'site/about' }),
  customHero: s({ kind: 'gown', color: '#b98787', accent: '#d6be9c', variant: 2, bg: '#ece3d5', photo: 'site/custom-hero', pool: 'gown,dress', poolIdx: 2 }),
  customTape: s({ kind: 'tape', color: '#f1e8d6', bg: '#e8dccb', photo: 'site/custom-tape' }),
  necks: [
    s({ kind: 'kurti', color: '#b98787', variant: 0, view: 'detail', bg: '#ece3d5', photo: 'site/neck-round', pool: 'kurti', poolIdx: 1 }),
    s({ kind: 'kurti', color: '#b98787', variant: 1, view: 'detail', bg: '#ece3d5', photo: 'site/neck-v', pool: 'kurti', poolIdx: 2 }),
    s({ kind: 'kurti', color: '#b98787', variant: 2, view: 'detail', bg: '#ece3d5', photo: 'site/neck-square', pool: 'kurti', poolIdx: 3 }),
  ],
  social: [
    s({ kind: 'kurti', color: '#b98787', variant: 1, bg: '#ece3d5', photo: 'site/social-1', pool: 'kurti', poolIdx: 4 }),
    s({ kind: 'fabric', color: '#d6be9c', pattern: 'floral', accent: '#b98787', photo: 'site/social-2', pool: 'fabric', poolIdx: 2 }),
    s({ kind: 'dress', color: '#2f2c2a', variant: 2, bg: '#e8d9d3', photo: 'site/social-3', pool: 'dress', poolIdx: 4 }),
    s({ kind: 'spools', color: '#b98787', bg: '#e8dccb', photo: 'site/social-4' }),
    s({ kind: 'threepiece', color: '#d7c5a5', variant: 1, pattern: 'jacquard', accent: '#b98787', bg: '#e5d8c3', photo: 'site/social-5', pool: 'three-piece', poolIdx: 4 }),
    s({ kind: 'tape', color: '#f1e8d6', bg: '#e8dccb', photo: 'site/social-6' }),
  ],
  /** Booking wizard step 2 — one tile per dress category */
  book: {
    'Three Piece': s({ kind: 'threepiece', color: '#d7c5a5', accent: '#d6be9c', variant: 2, bg: '#ece3d5', pattern: 'jacquard', photo: 'site/book-three-piece', pool: 'three-piece', poolIdx: 5 }),
    Kurti: s({ kind: 'kurti', color: '#b98787', accent: '#d6be9c', variant: 2, bg: '#ece3d5', pattern: 'plain', photo: 'site/book-kurti', pool: 'kurti', poolIdx: 5 }),
    Dress: s({ kind: 'dress', color: '#3c4a5c', accent: '#d6be9c', variant: 2, bg: '#ece3d5', pattern: 'plain', photo: 'site/book-dress', pool: 'dress', poolIdx: 5 }),
    'Other custom outfit': s({ kind: 'gown', color: '#7a2f3a', accent: '#d6be9c', variant: 2, bg: '#ece3d5', pattern: 'plain', photo: 'site/book-other', pool: 'gown,dress', poolIdx: 3 }),
  } as Record<string, ArtSpec>,
};
