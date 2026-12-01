import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { COLORS, PRODUCTS } from '../../core/data/catalog.data';
import { Product } from '../../core/models/models';
import { BdtPipe } from '../../shared/pipes';
import { IconComponent } from '../../shared/ui/icon.component';
import { ProductCardComponent } from '../../shared/ui/product-card.component';
import { QuickViewComponent } from '../../shared/ui/quick-view.component';

const CATS = [
  { id: '', label: 'All products' },
  { id: 'three-piece', label: 'Three Piece' },
  { id: 'kurti', label: 'Kurti' },
  { id: 'dress', label: 'Dresses' },
  { id: 'seasonal', label: 'Seasonal' },
  { id: 'premium', label: 'Premium' },
];

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent, ProductCardComponent, QuickViewComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="head">
      <div class="container">
        <nav class="crumbs"><a routerLink="/">Home</a> / <span>Shop</span></nav>
        <h1>{{ title() }}</h1>
        <p class="lead">{{ blurb() }}</p>
      </div>
    </section>

    <section class="container shop">
      <aside class="filters" [class.open]="filtersOpen()">
        <div class="f-head"><h4>Filters</h4><button class="btn btn--ghost btn--sm" type="button" (click)="reset()">Clear all</button><button class="x" type="button" (click)="filtersOpen.set(false)" aria-label="Close filters"><app-icon name="close" /></button></div>

        <div class="group"><h6>Category</h6>
          @for (c of cats; track c.id) {
            <label class="check radio"><input type="radio" name="cat" [checked]="category() === c.id" (change)="setCat(c.id)" /> <span>{{ c.label }} <small>{{ count(c.id) }}</small></span></label>
          }
        </div>
        <div class="group"><h6>Price — up to {{ maxPrice() | bdt }}</h6>
          <input type="range" min="1500" max="35000" step="500" [ngModel]="maxPrice()" (ngModelChange)="maxPrice.set(+$event)" aria-label="Maximum price" />
          <div class="row row--between muted small"><span>৳1,500</span><span>৳35,000</span></div>
        </div>
        <div class="group"><h6>Size</h6>
          <div class="row row--wrap" style="gap: 8px">@for (s of sizes; track s) { <button type="button" class="size-btn" style="min-width: 44px" [class.is-active]="sizeSel().includes(s)" (click)="toggle(sizeSel, s)">{{ s }}</button> }</div>
        </div>
        <div class="group"><h6>Colour</h6>
          <div class="row row--wrap" style="gap: 12px">@for (c of colorOpts; track c.hex) { <button type="button" class="swatch" [style.background]="c.hex" [class.is-active]="colorSel().includes(c.name)" [title]="c.name" [attr.aria-label]="c.name" (click)="toggle(colorSel, c.name)"></button> }</div>
        </div>
        <div class="group"><h6>Highlights</h6>
          <label class="check"><input type="checkbox" [checked]="onlyNew()" (change)="onlyNew.set(!onlyNew())" /> New arrivals</label>
          <label class="check"><input type="checkbox" [checked]="onlyBest()" (change)="onlyBest.set(!onlyBest())" /> Best sellers</label>
          <label class="check"><input type="checkbox" [checked]="onlySale()" (change)="onlySale.set(!onlySale())" /> Discounted</label>
        </div>
        <button class="btn btn--block mob-apply" type="button" (click)="filtersOpen.set(false)">Show {{ filtered().length }} results</button>
      </aside>

      <div class="results">
        <div class="toolbar">
          <button class="btn btn--outline btn--sm mob-filter" type="button" (click)="filtersOpen.set(true)"><app-icon name="filter" [size]="16" /> Filters</button>
          <div class="search"><app-icon name="search" [size]="18" /><input type="search" placeholder="Search the collection" [ngModel]="q()" (ngModelChange)="q.set($event)" aria-label="Search products" /></div>
          <span class="muted n">{{ filtered().length }} {{ filtered().length === 1 ? 'piece' : 'pieces' }}</span>
          <select class="select input--sm sort" [ngModel]="sort()" (ngModelChange)="sort.set($event)" aria-label="Sort">
            <option value="featured">Featured</option><option value="new">Newest</option><option value="best">Best sellers</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
        </div>

        @if (chips().length) {
          <div class="active-chips">@for (c of chips(); track c) { <span class="chip is-active">{{ c }}</span> }</div>
        }

        @if (visible().length) {
          <div class="grid-products">
            @for (p of visible(); track p.id) { <app-product-card [product]="p" (quickView)="quick.set($event)" /> }
          </div>
          @if (visible().length < filtered().length) {
            <div class="center" style="margin-top: 56px"><button class="btn btn--outline" type="button" (click)="limit.set(limit() + 9)">Load more ({{ filtered().length - visible().length }})</button></div>
          }
        } @else {
          <div class="none"><h3>No pieces match your filters</h3><p class="muted">Try removing a filter — or have it made for you.</p><div class="row" style="justify-content:center"><button class="btn btn--outline" type="button" (click)="reset()">Clear filters</button><a class="btn" routerLink="/book">Book home measurement</a></div></div>
        }
      </div>
    </section>
    <app-quick-view [product]="quick()" (closed)="quick.set(null)" />
  `,
  styles: [`
    :host { display: block; }
    .head { padding: 48px 0 40px; border-bottom: 1px solid var(--line); background: var(--white); h1 { font-size: clamp(2.2rem, 4vw, 3.4rem); margin-bottom: 10px; } .lead { margin: 0; } }
    .crumbs { font-size: 12px; color: var(--ink-3); margin-bottom: 18px; letter-spacing: .04em; a:hover { color: var(--ink); } }
    .shop { display: grid; grid-template-columns: 250px 1fr; gap: 56px; padding-block: 48px 96px; }
    .filters { position: sticky; top: calc(var(--header-h) + 24px); align-self: start; max-height: calc(100vh - var(--header-h) - 48px); overflow: auto; padding-right: 8px; }
    .f-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; h4 { margin: 0; } }
    .x, .mob-apply, .mob-filter { display: none; }
    .group { padding: 22px 0; border-top: 1px solid var(--line); display: grid; gap: 12px; h6 { margin: 0 0 4px; font-size: 10.5px; letter-spacing: .22em; text-transform: uppercase; color: var(--champagne-deep); font-weight: 500; } }
    .check small { color: var(--ink-3); margin-left: 4px; }
    .radio input { border-radius: 50%; } .radio input::after { border: 0; width: 8px; height: 8px; border-radius: 50%; background: var(--ivory); transform: scale(0); margin: 0; } .radio input:checked::after { transform: scale(1); }
    input[type=range] { width: 100%; accent-color: var(--charcoal); }
    .toolbar { display: flex; align-items: center; gap: 20px; margin-bottom: 28px; flex-wrap: wrap; }
    .search { flex: 1; min-width: 220px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--line-strong); padding: 6px 0; input { flex: 1; border: 0; background: transparent; font: inherit; outline: none; } &:focus-within { border-color: var(--charcoal); } }
    .sort { width: 210px; } .n { font-size: 13px; }
    .active-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; .chip { min-height: 30px; font-size: 11.5px; } }
    .grid-products { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px 24px; }
    .none { text-align: center; padding: 80px 0; display: grid; gap: 8px; }
    @media (max-width: 1100px) { .grid-products { grid-template-columns: repeat(2, 1fr); gap: 32px 16px; } }
    @media (max-width: 900px) {
      .shop { grid-template-columns: 1fr; gap: 0; }
      .mob-filter { display: inline-flex; }
      .filters { position: fixed; inset: 0 auto 0 0; width: min(380px, 100vw); max-height: none; z-index: 280; background: var(--ivory); padding: 24px; transform: translateX(-100%); transition: transform var(--t-med) var(--ease); box-shadow: var(--shadow-l); }
      .filters.open { transform: none; } .f-head .x, .mob-apply { display: grid; } .f-head .x { background: transparent; border: 0; place-items: center; width: 40px; height: 40px; }
      .mob-apply { position: sticky; bottom: 0; margin-top: 12px; }
      .sort { width: 100%; flex: 1 1 100%; }
    }
    @media (max-width: 560px) { .grid-products { gap: 28px 12px; } }
  `],
})
export class ShopComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  cats = CATS;
  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  colorOpts = Object.values(COLORS);

  category = signal('');
  q = signal('');
  sort = signal('featured');
  maxPrice = signal(35000);
  sizeSel = signal<string[]>([]);
  colorSel = signal<string[]>([]);
  onlyNew = signal(false);
  onlyBest = signal(false);
  onlySale = signal(false);
  limit = signal(9);
  filtersOpen = signal(false);
  quick = signal<Product | null>(null);

  constructor() {
    this.route.queryParamMap.subscribe((m) => {
      this.category.set(m.get('category') ?? '');
      this.q.set(m.get('q') ?? '');
      const s = m.get('sort');
      if (s) this.sort.set(s);
      this.onlySale.set(m.get('sale') === '1');
      this.limit.set(9);
    });
  }

  title = computed(() => CATS.find((c) => c.id === this.category())?.label ?? 'Shop the collection');
  blurb = computed(() => ({
    '': 'Ready-to-wear pieces from our own atelier — every one finished by hand and quality checked.',
    'three-piece': 'Kameez, trouser and dupatta, designed as one considered set.',
    kurti: 'Everyday elegance in breathable fabrics, cut for movement.',
    dress: 'Silhouettes that move with you — from the office to the evening.',
    seasonal: 'Eid, winter and wedding-season edits. Here for a short while.',
    premium: 'Hand-finished pieces for the occasions that matter most.',
  } as Record<string, string>)[this.category()] ?? '');

  matches(p: Product, cat: string): boolean {
    return !cat || p.category === cat || p.collection === cat;
  }
  count(cat: string): number {
    return PRODUCTS.filter((p) => this.matches(p, cat)).length;
  }

  filtered = computed(() => {
    const q = this.q().trim().toLowerCase();
    let l = PRODUCTS.filter((p) =>
      this.matches(p, this.category()) &&
      p.price <= this.maxPrice() &&
      (!this.sizeSel().length || this.sizeSel().some((s) => p.sizes.includes(s) && !p.soldOut.includes(s))) &&
      (!this.colorSel().length || p.colors.some((c) => this.colorSel().includes(c.name))) &&
      (!this.onlyNew() || p.isNew) && (!this.onlyBest() || p.isBest) && (!this.onlySale() || !!p.compareAt) &&
      (!q || (p.name + ' ' + p.fabric + ' ' + p.occasion + ' ' + p.style + ' ' + p.category).toLowerCase().includes(q))
    );
    const s = this.sort();
    if (s === 'low') l = [...l].sort((a, b) => a.price - b.price);
    else if (s === 'high') l = [...l].sort((a, b) => b.price - a.price);
    else if (s === 'new') l = [...l].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (s === 'best') l = [...l].sort((a, b) => Number(b.isBest) - Number(a.isBest) || b.reviews - a.reviews);
    return l;
  });
  visible = computed(() => this.filtered().slice(0, this.limit()));
  chips = computed(() => [
    ...this.sizeSel().map((s) => 'Size ' + s), ...this.colorSel(),
    ...(this.onlyNew() ? ['New'] : []), ...(this.onlyBest() ? ['Best sellers'] : []), ...(this.onlySale() ? ['Discounted'] : []),
    ...(this.maxPrice() < 35000 ? ['Up to ৳' + this.maxPrice().toLocaleString('en-IN')] : []), ...(this.q() ? ['“' + this.q() + '”'] : []),
  ]);

  setCat(id: string): void {
    this.router.navigate([], { queryParams: { category: id || null }, queryParamsHandling: 'merge' });
  }
  toggle(sig: ReturnType<typeof signal<string[]>>, v: string): void {
    sig.update((l) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]));
  }
  reset(): void {
    this.sizeSel.set([]); this.colorSel.set([]); this.onlyNew.set(false); this.onlyBest.set(false); this.onlySale.set(false); this.maxPrice.set(35000); this.q.set('');
    this.router.navigate([], { queryParams: {} });
  }
}
