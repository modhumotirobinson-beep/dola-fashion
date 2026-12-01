import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AREAS } from '../../core/data/ops.data';
import { Order } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../../shared/pipes';
import { ArtComponent } from '../../shared/ui/art.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, ArtComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="top"><div class="container"><h1>{{ placed() ? 'Thank you.' : 'Checkout' }}</h1></div></section>
    <div class="container wrap">
      @if (placed(); as o) {
        <div class="done panel">
          <span class="eyebrow">Order placed</span>
          <div class="bid"><small>Order ID</small><b>{{ o.id }}</b></div>
          <p>We’ve received your order and will confirm it shortly. Estimated delivery <b>{{ o.eta | date: 'EEE, d MMM' }}</b> to {{ o.area }}.</p>
          <p class="demo-note">Preview: no payment was taken and no SMS or email was sent.</p>
          <div class="row row--wrap" style="gap:14px"><a class="btn" routerLink="/account/orders">Track my order</a><a class="btn btn--outline" routerLink="/shop">Continue shopping</a></div>
        </div>
      } @else if (!cart.detailed().length) {
        <div class="done panel"><h2>Your bag is empty</h2><a class="btn" routerLink="/shop">Shop collection</a></div>
      } @else {
        <form class="form panel" (ngSubmit)="submit()" novalidate>
          <h3>Delivery details</h3>
          <div class="form-grid">
            <div class="field"><label for="n">Full name</label><input id="n" class="input" name="n" [(ngModel)]="f.name" [class.is-invalid]="e().name" />@if (e().name) { <span class="error">{{ e().name }}</span> }</div>
            <div class="field"><label for="p">Mobile number</label><input id="p" class="input" name="p" inputmode="tel" [(ngModel)]="f.phone" [class.is-invalid]="e().phone" />@if (e().phone) { <span class="error">{{ e().phone }}</span> }</div>
            <div class="field full"><label for="a">Address</label><textarea id="a" class="textarea" name="a" rows="2" [(ngModel)]="f.address" [class.is-invalid]="e().address"></textarea>@if (e().address) { <span class="error">{{ e().address }}</span> }</div>
            <div class="field"><label for="ar">Area</label><select id="ar" class="select" name="ar" [(ngModel)]="f.area" [class.is-invalid]="e().area"><option value="">Select area</option>@for (a of areas; track a) { <option>{{ a }}</option> }</select>@if (e().area) { <span class="error">{{ e().area }}</span> }</div>
          </div>
          <h3 style="margin-top:36px">Payment</h3>
          <div class="pay">
            @for (m of methods; track m.id) { <label class="m" [class.sel]="f.pay === m.id"><input type="radio" name="pay" [value]="m.id" [(ngModel)]="f.pay" /><div><b>{{ m.id }}</b><span>{{ m.d }}</span></div></label> }
          </div>
          <p class="demo-note">Simulated: in production, bKash, Nagad and card payments are created and verified on the server before an order is marked paid.</p>
          <button class="btn btn--lg btn--block" type="submit" [disabled]="busy()">{{ busy() ? 'Placing order…' : 'Place order · ' + (cart.total() | bdt) }}</button>
        </form>
        <aside class="sum panel">
          <h3>Your order</h3>
          @for (l of cart.detailed(); track $index) { <div class="it"><app-art [spec]="l.product.art" ratio="3 / 4" /><div><b>{{ l.product.name }}</b><span class="muted small">{{ l.size }} · {{ l.color }} · ×{{ l.qty }}</span></div><span>{{ l.product.price * l.qty | bdt }}</span></div> }
          <div class="r"><span>Subtotal</span><b>{{ cart.subtotal() | bdt }}</b></div>
          @if (cart.discount()) { <div class="r ok"><span>Coupon</span><b>− {{ cart.discount() | bdt }}</b></div> }
          <div class="r"><span>Delivery</span><b>{{ cart.delivery() ? (cart.delivery() | bdt) : 'Free' }}</b></div>
          <div class="r tot"><span>Total</span><b>{{ cart.total() | bdt }}</b></div>
        </aside>
      }
    </div>
  `,
  styles: [`
    :host { display: block; padding-bottom: 96px; } .top { padding: 48px 0 28px; h1 { margin: 0; } }
    .wrap { display: grid; grid-template-columns: 1fr 400px; gap: 40px; align-items: start; @media (max-width: 960px) { grid-template-columns: 1fr; } }
    .form, .sum, .done { padding: clamp(24px, 3vw, 40px); } .done { grid-column: 1 / -1; max-width: 720px; .bid { margin: 8px 0 20px; padding: 18px 22px; background: var(--charcoal); color: var(--ivory); small { display: block; letter-spacing: .2em; text-transform: uppercase; font-size: 10.5px; color: var(--champagne); } b { font-family: var(--font-display); font-weight: 400; font-size: 2rem; } } }
    h3 { margin-bottom: 20px; }
    .pay { display: grid; gap: 10px; margin-bottom: 16px; } .m { display: flex; gap: 14px; align-items: center; padding: 16px 18px; border: 1px solid var(--line-strong); cursor: pointer; input { accent-color: var(--charcoal); width: 18px; height: 18px; } b { font-weight: 500; } span { display: block; font-size: 12.5px; color: var(--ink-3); } &.sel { border-color: var(--charcoal); box-shadow: inset 0 0 0 1px var(--charcoal); } }
    .sum { position: sticky; top: calc(var(--header-h) + 20px); .it { display: grid; grid-template-columns: 56px 1fr auto; gap: 14px; align-items: center; padding: 10px 0; font-size: 13.5px; b { display: block; font-weight: 500; } } .r { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; &.ok { color: var(--ok); } &.tot { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 16px; b { font-family: var(--font-display); font-weight: 400; font-size: 1.5rem; } } } }
  `],
})
export class CheckoutComponent {
  cart = inject(CartService);
  private orders = inject(OrderService);
  private toast = inject(ToastService);
  areas = AREAS;
  placed = signal<Order | null>(null);
  busy = signal(false);
  e = signal<Partial<Record<'name' | 'phone' | 'address' | 'area', string>>>({});
  f = { name: 'Nusrat Jahan', phone: '', address: '', area: '', pay: 'Cash on Delivery' };
  methods = [
    { id: 'Cash on Delivery', d: 'Pay when your order arrives' }, { id: 'bKash', d: 'Simulated mobile payment' },
    { id: 'Nagad', d: 'Simulated mobile payment' }, { id: 'Card', d: 'Simulated card payment' }, { id: 'Bank Transfer', d: 'Details shown after order' },
  ];
  submit(): void {
    const f = this.f; const e: Partial<Record<'name' | 'phone' | 'address' | 'area', string>> = {};
    if (f.name.trim().length < 3) e['name'] = 'Enter your full name.';
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, ''))) e['phone'] = 'Enter a valid mobile number, e.g. 01712 345678.';
    if (f.address.trim().length < 8) e['address'] = 'Enter your full address.';
    if (!f.area) e['area'] = 'Select your area.';
    this.e.set(e);
    if (Object.keys(e).length) { this.toast.show('Please complete the highlighted fields.', 'warn'); return; }
    this.busy.set(true);
    setTimeout(() => {
      const lines = this.cart.detailed().map((l) => ({ name: l.product.name, sku: l.product.sku, qty: l.qty, price: l.product.price, size: l.size, color: l.color, art: l.product.art }));
      const o = this.orders.place(lines, f.pay, f.area);
      this.cart.clear(); this.placed.set(o); this.busy.set(false); window.scrollTo({ top: 0 });
    }, 900);
  }
}
