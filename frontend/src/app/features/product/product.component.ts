import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PRODUCTS, REVIEWS, productViews } from '../../core/data/catalog.data';
import { Product } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { PhotoService } from '../../core/services/photo.service';
import { ToastService } from '../../core/services/toast.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { BdtPipe } from '../../shared/pipes';
import { ArtComponent } from '../../shared/ui/art.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ModalComponent } from '../../shared/ui/modal.component';
import { ProductCardComponent } from '../../shared/ui/product-card.component';
import { QuickViewComponent } from '../../shared/ui/quick-view.component';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [RouterLink, ArtComponent, IconComponent, ModalComponent, ProductCardComponent, QuickViewComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (p(); as p) {
      <div class="container pdp">
        <nav class="crumbs"><a routerLink="/">Home</a> / <a routerLink="/shop">Shop</a> / <a routerLink="/shop" [queryParams]="{ category: p.category }">{{ catLabel() }}</a> / <span>{{ p.name }}</span></nav>
        <div class="grid-pdp">
          <!-- Gallery -->
          <div class="gallery">
            <div class="thumbs">
              @for (v of views(); track $index) {
                <button type="button" class="th" [class.on]="img() === $index" (click)="img.set($index)" [attr.aria-label]="'View image ' + ($index + 1)"><app-art [spec]="v" ratio="3 / 4" /></button>
              }
              <button type="button" class="th video" [class.on]="img() === 99" (click)="videoOpen.set(true)" aria-label="Play product video">
                <app-art [spec]="views()[0]" ratio="3 / 4" /><span><app-icon name="play" [size]="20" /></span>
              </button>
            </div>
            <div class="main" (mousemove)="zoomMove($event)" (mouseleave)="zoom.set(false)" (mouseenter)="zoom.set(true)">
              <div class="zoomable" [style.transform]="zoom() ? 'scale(1.7)' : 'none'" [style.transform-origin]="origin()">
                <app-art [spec]="current()" [alt]="p.name" ratio="3 / 4" />
              </div>
              <div class="flags">@if (p.isNew) { <span class="tag">New</span> } @if (p.compareAt) { <span class="tag sale">−{{ pct() }}%</span> }</div>
            </div>
          </div>

          <!-- Info -->
          <div class="info">
            <span class="eyebrow">{{ p.collection === 'premium' ? 'Premium collection' : p.collection === 'seasonal' ? 'Seasonal collection' : catLabel() }}</span>
            <h1>{{ p.name }}</h1>
            <div class="row meta">
              <span class="stars" [attr.aria-label]="p.rating + ' out of 5'">{{ stars() }}</span><a href="#reviews" class="muted small">{{ p.rating }} · {{ p.reviews }} reviews</a><span class="muted small">SKU {{ p.sku }}</span>
            </div>
            <div class="price big"><span class="now">{{ p.price | bdt }}</span>@if (p.compareAt) { <span class="was">{{ p.compareAt | bdt }}</span><span class="off">Save {{ p.compareAt - p.price | bdt }}</span> }</div>
            <p class="desc">{{ p.description }}</p>

            <div class="field"><span class="label">Colour — <b>{{ colorName() }}</b></span>
              <div class="row" style="gap: 14px">@for (c of p.colors; track c.hex) { <button class="swatch" type="button" [style.background]="c.hex" [class.is-active]="color() === c.hex" (click)="color.set(c.hex)" [attr.aria-label]="c.name" [title]="c.name"></button> }</div>
            </div>
            <div class="field">
              <div class="row row--between"><span class="label">Size — <b>{{ size() || 'Select' }}</b></span><button class="link-btn" type="button" (click)="guideOpen.set(true)">Size guide</button></div>
              <div class="row row--wrap" style="gap: 8px">@for (s of p.sizes; track s) { <button type="button" class="size-btn" [class.is-active]="size() === s" [class.is-out]="p.soldOut.includes(s)" (click)="size.set(s)">{{ s }}</button> }</div>
              @if (sizeError()) { <span class="error">Please select a size.</span> }
            </div>

            <div class="stock" [class.low]="p.stock < 10">
              <i></i>@if (p.stock < 10) { Only {{ p.stock }} left — selling fast } @else { In stock · ready to ship in 1–2 days }
            </div>

            <div class="buy">
              <div class="qty"><button type="button" (click)="qty.set(Math.max(1, qty() - 1))" aria-label="Decrease quantity"><app-icon name="minus" [size]="16" /></button><span>{{ qty() }}</span><button type="button" (click)="qty.set(Math.min(10, qty() + 1))" aria-label="Increase quantity"><app-icon name="plus" [size]="16" /></button></div>
              <button class="btn btn--lg add" type="button" (click)="add(false)">Add to bag</button>
              <button class="wish" type="button" (click)="wish()" [attr.aria-label]="wl.has(p.id) ? 'Remove from wishlist' : 'Add to wishlist'" [class.on]="wl.has(p.id)"><app-icon name="heart" [filled]="wl.has(p.id)" /></button>
            </div>
            <button class="btn btn--outline btn--lg btn--block" type="button" (click)="add(true)">Buy now</button>

            <div class="custom">
              <app-icon name="ruler" />
              <div><b>Prefer it made to your measurements?</b><p>Book a home measurement and we will craft this style for your exact fit.</p><a class="link" routerLink="/book" [queryParams]="{ category: p.category }">Book home measurement</a></div>
            </div>

            <div class="acc">
              @for (a of accordion(); track a.t; let i = $index) {
                <div class="item" [class.open]="open() === i">
                  <button type="button" (click)="open.set(open() === i ? -1 : i)"><span>{{ a.t }}</span><app-icon name="chevron-down" [size]="18" /></button>
                  @if (open() === i) { <div class="body">@for (l of a.l; track l) { <p>{{ l }}</p> }</div> }
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Reviews -->
        <section id="reviews" class="reviews">
          <div class="r-sum">
            <h2>Customer reviews</h2>
            <div class="big-rate"><b>{{ p.rating }}</b><div><span class="stars">{{ stars() }}</span><p class="muted small">Based on {{ p.reviews }} reviews</p></div></div>
            <div class="bars">@for (b of bars; track b.s) { <div><span>{{ b.s }}★</span><i><u [style.width.%]="b.w"></u></i><span>{{ b.w }}%</span></div> }</div>
            <p class="muted small">Sample reviews for the design preview.</p>
          </div>
          <div class="r-list">
            @for (r of reviews; track r.name) {
              <article>
                <div class="row row--between"><span class="stars">{{ '★★★★★'.slice(0, r.rating) }}</span><span class="muted small">{{ r.date }}</span></div>
                <h4>{{ r.title }}</h4><p>{{ r.body }}</p>
                <p class="muted small"><b>{{ r.name }}</b> @if (r.verified) { · Verified purchase } @if (r.fit) { · {{ r.fit }} }</p>
              </article>
            }
          </div>
        </section>

        <!-- Related -->
        <section class="related">
          <h2>You may also love</h2>
          <div class="rel-grid">@for (r of related(); track r.id) { <app-product-card [product]="r" (quickView)="quick.set($event)" /> }</div>
        </section>
      </div>

      <!-- Mobile sticky bar -->
      <div class="sticky"><div><b>{{ p.price | bdt }}</b><small>{{ p.name }}</small></div><button class="btn" type="button" (click)="add(false)">Add to bag</button></div>

      <app-modal [open]="guideOpen()" title="Size guide" (closed)="guideOpen.set(false)">
        <p class="muted">Body measurements in inches. For a made-to-measure fit, <a routerLink="/book" class="link">book a home measurement</a>.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th><th>Shoulder</th></tr></thead><tbody>
          @for (r of guide; track r[0]) { <tr><td class="strong">{{ r[0] }}</td><td>{{ r[1] }}</td><td>{{ r[2] }}</td><td>{{ r[3] }}</td><td>{{ r[4] }}</td></tr> }
        </tbody></table></div>
      </app-modal>

      <app-modal [open]="videoOpen()" title="Product video" size="narrow" (closed)="videoOpen.set(false)">
        <div class="vid"><div class="sway"><app-art [spec]="views()[0]" ratio="3 / 4" /></div></div>
        <p class="muted small" style="margin-top: 14px">Placeholder motion preview. In production this slot plays the product's runway / detail video (MP4 or HLS) uploaded from Product Management.</p>
      </app-modal>
      <app-quick-view [product]="quick()" (closed)="quick.set(null)" />
    } @else {
      <div class="container" style="padding-block: 120px; text-align: center"><h2>We couldn’t find that piece</h2><a class="btn" routerLink="/shop">Back to shop</a></div>
    }
  `,
  styles: [`
    :host { display: block; }
    .pdp { padding-block: 32px 96px; }
    .crumbs { font-size: 12px; color: var(--ink-3); margin-bottom: 28px; a:hover { color: var(--ink); } }
    .grid-pdp { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: clamp(32px, 5vw, 80px); align-items: start; }
    .gallery { display: grid; grid-template-columns: 84px 1fr; gap: 16px; position: sticky; top: calc(var(--header-h) + 20px); }
    .thumbs { display: grid; gap: 10px; align-content: start; }
    .th { border: 1px solid transparent; padding: 0; background: transparent; position: relative; opacity: .7; transition: all var(--t-fast); &.on, &:hover { opacity: 1; border-color: var(--charcoal); } &.video span { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(37,37,37,.38); color: var(--white); } }
    .main { position: relative; overflow: hidden; cursor: zoom-in; background: var(--ivory-2); } .zoomable { transition: transform var(--t-med) var(--ease); }
    .flags { position: absolute; top: 14px; left: 14px; display: flex; gap: 6px; } .tag { font-size: 10px; letter-spacing: .16em; text-transform: uppercase; padding: 5px 10px; background: var(--white); } .tag.sale { background: var(--rose); color: #fff; }
    .info { display: grid; gap: 20px; h1 { font-size: clamp(2rem, 3.2vw, 2.8rem); margin: 0; } }
    .meta { gap: 18px; } .stars { color: var(--champagne-deep); letter-spacing: 2px; font-size: 14px; }
    .big { font-size: 1.4rem; } .big .now { font-family: var(--font-display); font-size: 1.9rem; font-weight: 400; }
    .desc { color: var(--ink-2); margin: 0; }
    .field { display: grid; gap: 12px; } .label b { color: var(--ink); text-transform: none; letter-spacing: 0; font-weight: 500; }
    .link-btn { border: 0; background: transparent; font-size: 12px; text-decoration: underline; text-underline-offset: 4px; padding: 0; }
    .stock { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--ok); i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; } &.low { color: var(--warn); } }
    .buy { display: grid; grid-template-columns: auto 1fr 52px; gap: 12px; }
    .qty { display: inline-flex; align-items: center; border: 1px solid var(--charcoal); height: 56px; button { width: 44px; height: 100%; border: 0; background: transparent; display: grid; place-items: center; &:hover { background: var(--ivory-2); } } span { min-width: 34px; text-align: center; } }
    .wish { border: 1px solid var(--line-strong); background: var(--white); display: grid; place-items: center; &:hover { border-color: var(--charcoal); } &.on { color: var(--rose-deep); } }
    .custom { display: grid; grid-template-columns: 24px 1fr; gap: 16px; padding: 22px; background: var(--champagne-soft); p { margin: 4px 0 10px; font-size: 13.5px; color: var(--ink-2); } app-icon { color: var(--champagne-deep); } }
    .acc .item { border-top: 1px solid var(--line); &:last-child { border-bottom: 1px solid var(--line); } button { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 18px 0; border: 0; background: transparent; font-size: 12px; letter-spacing: .16em; text-transform: uppercase; } &.open app-icon { transform: rotate(180deg); } .body { padding: 0 0 18px; color: var(--ink-2); font-size: 14px; p { margin: 0 0 8px; } } }
    .reviews { display: grid; grid-template-columns: 340px 1fr; gap: 80px; margin-top: 96px; padding-top: 72px; border-top: 1px solid var(--line); h2 { font-size: 2rem; } }
    .big-rate { display: flex; align-items: center; gap: 16px; margin: 18px 0 24px; b { font-family: var(--font-display); font-size: 3.4rem; font-weight: 400; line-height: 1; } p { margin: 0; } }
    .bars { display: grid; gap: 8px; margin-bottom: 18px; > div { display: grid; grid-template-columns: 28px 1fr 38px; gap: 12px; align-items: center; font-size: 12px; color: var(--ink-3); } i { height: 4px; background: var(--ivory-3); } u { display: block; height: 100%; background: var(--charcoal); }  }
    .r-list { display: grid; gap: 0; article { padding: 28px 0; border-bottom: 1px solid var(--line); &:first-child { padding-top: 0; } h4 { margin: 10px 0 6px; } p { margin: 0 0 8px; color: var(--ink-2); } } }
    .related { margin-top: 96px; h2 { text-align: center; margin-bottom: 48px; } }
    .rel-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
    .sticky { display: none; }
    .vid { background: var(--ivory-2); padding: 24px; display: grid; place-items: center; overflow: hidden; } .sway { width: 70%; transform-origin: 50% 8%; animation: sway 3.2s ease-in-out infinite alternate; }
    @keyframes sway { from { transform: rotate(-3.5deg); } to { transform: rotate(3.5deg); } }
    @media (max-width: 1000px) { .grid-pdp { grid-template-columns: 1fr; } .gallery { position: static; grid-template-columns: 1fr; } .thumbs { grid-auto-flow: column; grid-auto-columns: 64px; order: 2; overflow-x: auto; } .reviews { grid-template-columns: 1fr; gap: 40px; } .rel-grid { grid-template-columns: repeat(2, 1fr); gap: 28px 14px; } .main { cursor: default; } }
    @media (max-width: 700px) { .sticky { position: fixed; z-index: 90; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 20px; background: var(--white); border-top: 1px solid var(--line); box-shadow: 0 -10px 30px -18px rgba(0,0,0,.3); div { display: grid; line-height: 1.2; small { color: var(--ink-3); max-width: 170px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } } } .pdp { padding-bottom: 120px; } }
  `],
})
export class ProductComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);
  private cart = inject(CartService);
  wl = inject(WishlistService);
  Math = Math;

  slug = toSignal(this.route.paramMap.pipe(map((m) => m.get('slug') ?? '')), { initialValue: '' });
  p = computed<Product | undefined>(() => PRODUCTS.find((x) => x.slug === this.slug()));
  img = signal(0);
  color = signal('');
  size = signal('');
  qty = signal(1);
  open = signal(0);
  zoom = signal(false);
  origin = signal('50% 50%');
  guideOpen = signal(false);
  videoOpen = signal(false);
  sizeError = signal(false);
  quick = signal<Product | null>(null);
  reviews = REVIEWS;
  guide = [['XS', 32, 26, 35, 13.5], ['S', 34, 28, 37, 14], ['M', 36, 30, 39, 14.5], ['L', 38, 32, 41, 15], ['XL', 40, 34, 43, 15.5], ['XXL', 42, 36, 45, 16]];
  bars = [{ s: 5, w: 78 }, { s: 4, w: 16 }, { s: 3, w: 4 }, { s: 2, w: 1 }, { s: 1, w: 1 }];

  constructor() {
    effect(() => {
      const p = this.p();
      if (p) { this.color.set(p.colors[0].hex); this.size.set(''); this.img.set(0); this.qty.set(1); this.sizeError.set(false); }
    }, { allowSignalWrites: true });
  }
  private photos = inject(PhotoService);
  /** With real photography, the gallery shows only the shots that exist; without, all generated views. */
  views = computed(() => {
    const all = productViews(this.p()!, this.color());
    const real = this.photos.gallery(all);
    return real.length ? real : all;
  });
  current = computed(() => this.views()[this.img()] ?? this.views()[0]);
  colorName = computed(() => this.p()?.colors.find((c) => c.hex === this.color())?.name ?? '');
  catLabel = computed(() => ({ 'three-piece': 'Three Piece', kurti: 'Kurti', dress: 'Dresses' } as Record<string, string>)[this.p()?.category ?? ''] ?? '');
  pct = computed(() => { const p = this.p(); return p?.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0; });
  stars = computed(() => '★★★★★'.slice(0, Math.round(this.p()?.rating ?? 0)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(this.p()?.rating ?? 0)));
  related = computed(() => PRODUCTS.filter((x) => x.category === this.p()?.category && x.id !== this.p()?.id).slice(0, 4));
  accordion = computed(() => { const p = this.p()!; return [
    { t: 'Fabric details', l: [p.fabricDetail] },
    { t: 'Care instructions', l: p.care },
    { t: 'Delivery & returns', l: ['Dhaka 1–2 working days · Outside Dhaka 3–5 working days. Free delivery above ৳5,000.', 'Exchange within 7 days if unworn and tagged. See our Return & Exchange policy.'] },
  ]; });

  zoomMove(e: MouseEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.origin.set(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  }
  add(buyNow: boolean): void {
    const p = this.p(); if (!p) return;
    if (!this.size()) { this.sizeError.set(true); this.toast.show('Please select a size first.', 'warn'); return; }
    this.cart.add(p.id, this.size(), this.colorName(), this.qty());
    if (buyNow) { this.router.navigate(['/checkout']); return; }
    this.toast.show(`${p.name} added to your bag`);
    this.cart.drawerOpen.set(true);
  }
  wish(): void {
    const p = this.p(); if (!p) return;
    this.toast.show(this.wl.toggle(p.id) ? 'Added to wishlist' : 'Removed from wishlist', 'info');
  }
}
