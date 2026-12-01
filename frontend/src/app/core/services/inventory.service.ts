import { Injectable, computed, inject, signal } from '@angular/core';
import { INVENTORY } from '../data/ops.data';
import { InventoryItem } from '../models/models';
import { ActivityService } from './activity.service';

export interface Movement {
  at: number;
  itemId: string;
  type: 'Stock in' | 'Stock out' | 'Adjustment' | 'Production use' | 'Wastage';
  qty: number;
  ref: string;
}

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private activity = inject(ActivityService);
  readonly items = signal<InventoryItem[]>(INVENTORY.map((i) => ({ ...i })));
  readonly movements = signal<Movement[]>([
    { at: Date.now() - 3600_000 * 5, itemId: 'INV-001', type: 'Stock in', qty: 120, ref: 'PO-1188 · Rahman Textiles' },
    { at: Date.now() - 3600_000 * 20, itemId: 'INV-004', type: 'Production use', qty: -7, ref: 'PR-5005' },
    { at: Date.now() - 3600_000 * 30, itemId: 'INV-009', type: 'Wastage', qty: -3, ref: 'Defective zippers' },
  ]);

  readonly low = computed(() => this.items().filter((i) => i.stock <= i.reorder));
  readonly valuation = computed(() => this.items().reduce((s, i) => s + i.stock * i.unitCost, 0));

  move(id: string, type: Movement['type'], qty: number, ref: string): boolean {
    const it = this.items().find((i) => i.id === id);
    if (!it) return false;
    const signed = type === 'Stock in' ? Math.abs(qty) : type === 'Adjustment' ? qty : -Math.abs(qty);
    if (it.stock + signed < 0) return false;
    this.items.update((l) => l.map((i) => (i.id === id ? { ...i, stock: Math.round((i.stock + signed) * 100) / 100, wastage: type === 'Wastage' ? i.wastage + Math.abs(qty) : i.wastage } : i)));
    this.movements.update((m) => [{ at: Date.now(), itemId: id, type, qty: signed, ref }, ...m]);
    const after = this.items().find((i) => i.id === id)!;
    if (after.stock <= after.reorder) this.activity.push(`Low stock: ${after.name} (${after.stock} ${after.unit})`, 'Inventory', 'admin');
    return true;
  }

  /** Match a production material line to a stock item and deduct it. */
  consume(material: { item: string; qty: number; unit: string }, ref: string): string | null {
    const key = material.item.split(' — ')[0].toLowerCase().replace(' trim', '').replace(' / embroidery thread', '');
    const hit = this.items().find((i) => i.name.toLowerCase().includes(key));
    if (!hit) return null;
    return this.move(hit.id, 'Production use', material.qty, ref) ? hit.name : null;
  }
}
