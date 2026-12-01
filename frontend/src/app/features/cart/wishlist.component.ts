import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PRODUCTS } from '../../core/data/catalog.data';
import { Product } from '../../core/models/models';
import { WishlistService } from '../../core/services/wishlist.service';
import { ProductCardComponent } from '../../shared/ui/product-card.component';
import { QuickViewComponent } from '../../shared/ui/quick-view.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, QuickViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!embedded) { <section class="top"><div class="container"><h1>Wishlist</h1><p class="muted">{{ items().length }} saved piece{{ items().length === 1 ? '' : 's' }}</p></div></section> } @else { <h2 style="font-size:1.9rem;margin-bottom:24px">Wishlist</h2> }
    <div [class.container]="!embedded">
      @if (items().length) { <div class="grid">@for (p of items(); track p.id) { <app-product-card [product]="p" (quickView)="qv.set($event)" /> }</div> }
      @else { <div class="empty"><h2>Nothing saved yet</h2><p class="muted">Tap the heart on any piece to keep it here.</p><a routerLink="/shop" class="btn">Explore the collection</a></div> }
    </div>
    @if (qv(); as p) { <app-quick-view [product]="p" (closed)="qv.set(null)" /> }
  `,
  styles: [`:host { display: block; padding-bottom: 96px; } .top { padding: 48px 0 32px; h1 { margin: 0; } p { margin: 6px 0 0; } } .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px 20px; @media (max-width: 1000px) { grid-template-columns: repeat(2, 1fr); } @media (min-width: 1001px) { :host-context(.embedded) & { grid-template-columns: repeat(3, 1fr); } } @media (max-width: 560px) { gap: 24px 12px; } } .empty { text-align: center; padding: 80px 0; h2 { margin-bottom: 8px; } p { margin-bottom: 24px; } }`],
})
export class WishlistComponent {
  private w = inject(WishlistService);
  embedded = !!inject(ActivatedRoute).snapshot.data['embedded'];
  qv = signal<Product | null>(null);
  items = computed(() => this.w.ids().map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => !!p));
}
