import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../../shared/pipes';
import { ArtComponent } from '../../shared/ui/art.component';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [FormsModule, RouterLink, ArtComponent, IconComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="top"><div class="container"><h1>Shopping bag</h1><p class="muted">{{ cart.count() }} item{{ cart.count() === 1 ? '' : 's' }}</p></div></section>
    <div class="container wrap">
      @if (cart.detailed().length) {
        <div class="lines">
          @for (l of cart.detailed(); track $index; let i = $index) {
            <article class="line">
              <a [routerLink]="['/product', l.product.slug]"><app-art [spec]="l.product.art" ratio="3 / 4" /></a>
              <div class="info">
                <a [routerLink]="['/product', l.product.slug]"><h3>{{ l.product.name }}</h3></a>
                <p class="muted small">SKU {{ l.product.sku }} · Size {{ l.size }} · {{ l.color }}</p>
                <div class="qty"><button type="button" (click)="cart.setQty(i, l.qty - 1)" aria-label="Decrease"><app-icon name="minus" [size]="14" /></button><span>{{ l.qty }}</span><button type="button" (click)="cart.setQty(i, l.qty + 1)" aria-label="Increase"><app-icon name="plus" [size]="14" /></button></div>
                <button type="button" class="rm" (click)="cart.remove(i)">Remove</button>
              </div>
              <b class="p">{{ l.product.price * l.qty | bdt }}</b>
            </article>
          }
        </div>
        <aside class="sum panel">
          <h3>Order summary</h3>
          <div class="r"><span>Subtotal</span><b>{{ cart.subtotal() | bdt }}</b></div>
          @if (cart.discount()) { <div class="r ok"><span>Coupon {{ cart.coupon() }}</span><b>− {{ cart.discount() | bdt }}</b></div> }
          <div class="r"><span>Delivery</span><b>{{ cart.delivery() ? (cart.delivery() | bdt) : 'Free' }}</b></div>
          <div class="r tot"><span>Total</span><b>{{ cart.total() | bdt }}</b></div>
          <div class="coupon"><input class="input" placeholder="Coupon code (try DOLA10)" [(ngModel)]="code" (keyup.enter)="apply()" /><button class="btn btn--outline" type="button" (click)="apply()">Apply</button></div>
          <a routerLink="/checkout" class="btn btn--block btn--lg">Checkout</a>
          <a routerLink="/shop" class="link center-link">Continue shopping</a>
        </aside>
      } @else {
        <div class="empty"><h2>Your bag is empty</h2><p class="muted">Discover this season’s collection, or design something made for you.</p><div class="row" style="gap:14px;justify-content:center"><a routerLink="/shop" class="btn">Shop collection</a><a routerLink="/book" class="btn btn--outline">Book home measurement</a></div></div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; padding-bottom: 96px; } .top { padding: 48px 0 28px; h1 { margin: 0; } p { margin: 6px 0 0; } }
    .wrap { display: grid; grid-template-columns: 1fr 380px; gap: 48px; align-items: start; @media (max-width: 960px) { grid-template-columns: 1fr; } }
    .line { display: grid; grid-template-columns: 110px 1fr auto; gap: 24px; padding: 24px 0; border-top: 1px solid var(--line); &:last-child { border-bottom: 1px solid var(--line); } h3 { font-size: 1.25rem; margin: 0 0 4px; } .p { font-family: var(--font-display); font-weight: 400; font-size: 1.25rem; } @media (max-width: 560px) { grid-template-columns: 84px 1fr; .p { grid-column: 2; } } }
    .qty { display: inline-flex; align-items: center; border: 1px solid var(--line-strong); margin: 10px 14px 0 0; button { width: 34px; height: 34px; border: 0; background: transparent; display: grid; place-items: center; &:hover { background: var(--ivory-2); } } span { min-width: 30px; text-align: center; font-size: 14px; } }
    .rm { border: 0; background: transparent; font-size: 12px; text-decoration: underline; text-underline-offset: 3px; color: var(--ink-3); &:hover { color: var(--bad); } }
    .sum { padding: 32px; position: sticky; top: calc(var(--header-h) + 20px); h3 { margin-bottom: 18px; } .r { display: flex; justify-content: space-between; padding: 10px 0; font-size: 14px; &.ok { color: var(--ok); } &.tot { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 18px; font-size: 1.1rem; b { font-family: var(--font-display); font-weight: 400; font-size: 1.6rem; } } } .coupon { display: flex; gap: 8px; margin: 18px 0; } .center-link { display: block; text-align: center; margin-top: 16px; } }
    .empty { grid-column: 1 / -1; text-align: center; padding: 80px 0; }
  `],
})
export class CartComponent {
  cart = inject(CartService);
  private toast = inject(ToastService);
  code = '';
  apply(): void {
    if (this.cart.applyCoupon(this.code)) this.toast.show('Coupon DOLA10 applied — 10% off', 'ok'); else this.toast.show('That coupon is not valid.', 'warn');
  }
}
