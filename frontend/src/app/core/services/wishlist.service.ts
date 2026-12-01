import { Injectable, computed, signal } from '@angular/core';
import { store } from './storage';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  readonly ids = signal<string[]>(store.get<string[]>('wishlist', ['P1007', 'P1013', 'P1019']));
  readonly count = computed(() => this.ids().length);
  has(id: string): boolean {
    return this.ids().includes(id);
  }
  toggle(id: string): boolean {
    const added = !this.has(id);
    this.ids.update((l) => (added ? [...l, id] : l.filter((x) => x !== id)));
    store.set('wishlist', this.ids());
    return added;
  }
}
