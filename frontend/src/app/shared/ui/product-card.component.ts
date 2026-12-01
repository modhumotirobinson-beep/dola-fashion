import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/models';
import { WishlistService } from '../../core/services/wishlist.service';
import { ToastService } from '../../core/services/toast.service';
import { productViews } from '../../core/data/catalog.data';
import { PhotoService } from '../../core/services/photo.service';
import { BdtPipe } from '../pipes';
import { ArtComponent } from './art.component';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, ArtComponent, IconComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="card">
      <div class="media">
        <a [routerLink]="['/product', product().slug]" class="img" [attr.aria-label]="product().name">
          <app-art [spec]="main()" [src]="product().photos?.[0] ?? null" [alt]="product().name" />
          @if (hover(); as h) { <app-art class="alt" [spec]="h" [src]="product().photos?.[1] ?? null" /> }
        </a>
        <div class="tags">
          @if (product().isNew) { <span class="tag">New</span> }
          @if (product().compareAt) { <span class="tag sale">−{{ pct() }}%</span> }
          @if (product().isBest && !product().isNew) { <span class="tag dark">Best seller</span> }
        </div>
        <button class="heart" type="button" [class.on]="wished()" (click)="toggleWish()" [attr.aria-label]="wished() ? 'Remove from wishlist' : 'Add to wishlist'">
          <app-icon name="heart" [size]="18" [filled]="wished()" />
        </button>
        <button class="quick" type="button" (click)="quickView.emit(product())">Quick view</button>
      </div>
      <div class="info">
        <div class="row row--between">
          <a [routerLink]="['/product', product().slug]" class="name">{{ product().name }}</a>
        </div>
        <div class="meta">{{ product().fabric }}</div>
        <div class="row row--between">
          <div class="price"><span class="now">{{ product().price | bdt }}</span>@if (product().compareAt) { <span class="was">{{ product().compareAt | bdt }}</span> }</div>
          <div class="dots">@for (c of product().colors; track c.hex) { <i [style.background]="c.hex" [title]="c.name"></i> }</div>
        </div>
      </div>
    </article>
  `,
  styles: [
    `
      .card { display: block; }
      .media { position: relative; overflow: hidden; background: var(--ivory-2); }
      .img { display: block; position: relative; }
      .img app-art { transition: transform 900ms var(--ease), opacity var(--t-med) var(--ease); }
      .img .alt { position: absolute; inset: 0; opacity: 0; }
      .card:hover .img .alt { opacity: 1; }
      .card:hover .img app-art { transform: scale(1.03); }
      .tags { position: absolute; top: 12px; left: 12px; display: flex; gap: 6px; flex-wrap: wrap; pointer-events: none; }
      .tag { font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; padding: 5px 9px; background: var(--white); color: var(--charcoal); }
      .tag.sale { background: var(--rose); color: var(--white); }
      .tag.dark { background: var(--charcoal); color: var(--ivory); }
      .heart { position: absolute; top: 8px; right: 8px; width: 38px; height: 38px; border: 0; background: transparent; display: grid; place-items: center; color: var(--charcoal); transition: transform var(--t-fast); }
      .heart:hover { transform: scale(1.12); }
      .heart.on { color: var(--rose-deep); }
      .quick { position: absolute; left: 12px; right: 12px; bottom: 12px; height: 44px; border: 0; background: rgba(255,255,255,.94); font-size: 11px; letter-spacing: .2em; text-transform: uppercase; transform: translateY(calc(100% + 16px)); transition: transform var(--t-med) var(--ease), background var(--t-fast); }
      .quick:hover { background: var(--charcoal); color: var(--ivory); }
      .card:hover .quick, .quick:focus-visible { transform: none; }
      @media (hover: none) { .quick { display: none; } }
      .info { padding: 16px 2px 0; }
      .name { font-family: var(--font-display); font-size: 1.12rem; line-height: 1.25; }
      .name:hover { color: var(--champagne-deep); }
      .meta { font-size: 12.5px; color: var(--ink-3); margin: 3px 0 8px; }
      .dots { display: flex; gap: 5px; }
      .dots i { width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(37,37,37,.18); }
      .price { font-size: 14.5px; }
    `,
  ],
})
export class ProductCardComponent {
  product = input.required<Product>();
  quickView = output<Product>();
  private wl = inject(WishlistService);
  private toast = inject(ToastService);
  private tick = signal(0);
  private photos = inject(PhotoService);
  views = computed(() => productViews(this.product()));
  private gallery = computed(() => this.photos.gallery(this.views()));
  /** main image: first real shot, else the generated front view */
  main = computed(() => this.gallery()[0] ?? this.views()[0]);
  /** hover image: second real shot; with photography there is no artwork fallback, so no hover if only one shot exists */
  hover = computed(() => (this.gallery().length ? (this.gallery()[1] ?? null) : this.views()[1]));
  pct = computed(() => { const p = this.product(); return p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0; });
  wished = computed(() => { this.tick(); return this.wl.has(this.product().id); });
  toggleWish(): void {
    const added = this.wl.toggle(this.product().id);
    this.tick.update((n) => n + 1);
    this.toast.show(added ? 'Added to wishlist' : 'Removed from wishlist', 'info');
  }
}
