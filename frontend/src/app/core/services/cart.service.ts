import { Injectable, computed, signal } from '@angular/core';
import { PRODUCTS } from '../data/catalog.data';
import { Product } from '../models/models';
import { store } from './storage';

export interface CartLine {
  productId: string;
  size: string;
  color: string;
  qty: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly lines = signal<CartLine[]>(store.get<CartLine[]>('cart', []));
  readonly drawerOpen = signal(false);
  readonly coupon = signal<string | null>(store.get<string | null>('coupon', null));

  readonly detailed = computed(() =>
    this.lines()
      .map((l) => ({ ...l, product: PRODUCTS.find((p) => p.id === l.productId) as Product }))
      .filter((l) => !!l.product)
  );
  readonly count = computed(() => this.lines().reduce((s, l) => s + l.qty, 0));
  readonly subtotal = computed(() => this.detailed().reduce((s, l) => s + l.product.price * l.qty, 0));
  readonly discount = computed(() => (this.coupon() === 'DOLA10' ? Math.round(this.subtotal() * 0.1) : 0));
  readonly delivery = computed(() => (this.subtotal() === 0 ? 0 : this.subtotal() - this.discount() >= 5000 ? 0 : 80));
  readonly total = computed(() => this.subtotal() - this.discount() + this.delivery());

  add(productId: string, size: string, color: string, qty = 1): void {
    this.lines.update((ls) => {
      const i = ls.findIndex((l) => l.productId === productId && l.size === size && l.color === color);
      if (i >= 0) return ls.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l));
      return [...ls, { productId, size, color, qty }];
    });
    this.persist();
  }
  setQty(i: number, qty: number): void {
    this.lines.update((ls) => (qty <= 0 ? ls.filter((_, j) => j !== i) : ls.map((l, j) => (j === i ? { ...l, qty } : l))));
    this.persist();
  }
  remove(i: number): void {
    this.setQty(i, 0);
  }
  clear(): void {
    this.lines.set([]);
    this.coupon.set(null);
    this.persist();
  }
  applyCoupon(code: string): boolean {
    if (code.trim().toUpperCase() === 'DOLA10') {
      this.coupon.set('DOLA10');
      this.persist();
      return true;
    }
    return false;
  }
  private persist(): void {
    store.set('cart', this.lines());
    store.set('coupon', this.coupon());
  }
}
