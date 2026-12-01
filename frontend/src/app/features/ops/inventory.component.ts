import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventoryItem } from '../../core/models/models';
import { InventoryService, Movement } from '../../core/services/inventory.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../../shared/pipes';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { ModalComponent } from '../../shared/ui/modal.component';
import { ADM } from '../admin/admin.styles';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [FormsModule, DatePipe, BdtPipe, BadgeComponent, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `.tabs { display: flex; border-bottom: 1px solid var(--line); margin-bottom: 16px; button { padding: 12px 20px; border: 0; background: transparent; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); border-bottom: 2px solid transparent; margin-bottom: -1px; &.on { color: var(--ink); border-color: var(--charcoal); } } } .meter { width: 90px; height: 5px; background: var(--ivory-3); display: inline-block; vertical-align: middle; margin-right: 8px; i { display: block; height: 100%; background: var(--charcoal); &.low { background: var(--bad); } } }`],
  template: `
    <div class="ph"><div><h1>Inventory</h1><p>Fabrics, trims and packaging · stock is deducted automatically when production reaches Cutting</p></div></div>
    <div class="grid4"><div class="kpi"><span>Items</span><b>{{ inv.items().length }}</b></div><div class="kpi"><span>Low stock</span><b>{{ inv.low().length }}</b><small [class]="inv.low().length ? 'down' : ''">at or below reorder level</small></div><div class="kpi"><span>Stock valuation</span><b>{{ inv.valuation() | bdt }}</b></div><div class="kpi"><span>Wastage logged</span><b>{{ wastage() }}</b><small>units, all items</small></div></div>
    <div class="tabs" style="margin-top:20px"><button type="button" [class.on]="tab() === 0" (click)="tab.set(0)">Stock</button><button type="button" [class.on]="tab() === 1" (click)="tab.set(1)">Movements</button><button type="button" [class.on]="tab() === 2" (click)="tab.set(2)">Purchase orders ({{ pos().length }})</button></div>
    @if (tab() === 0) {
      <div class="toolbar"><input class="input" placeholder="Search material…" [ngModel]="q()" (ngModelChange)="q.set($event)" /><select class="select" [ngModel]="grp()" (ngModelChange)="grp.set($event)"><option value="">All groups</option>@for (g of groups(); track g) { <option>{{ g }}</option> }</select><label class="check"><input type="checkbox" [ngModel]="onlyLow()" (ngModelChange)="onlyLow.set($event)" /><span>Low stock only</span></label></div>
      <div class="tbl"><table class="table"><thead><tr><th>ID</th><th>Material</th><th>Group</th><th>Supplier</th><th class="num">Stock</th><th class="num">Unit cost</th><th class="num">Value</th><th></th></tr></thead><tbody>
        @for (i of items(); track i.id) { <tr><td class="strong">{{ i.id }}</td><td>{{ i.name }} @if (i.stock <= i.reorder) { <app-badge status="Low stock" /> }</td><td>{{ i.group }}</td><td>{{ i.supplier }}</td><td class="num"><span class="meter"><i [class.low]="i.stock <= i.reorder" [style.width.%]="min(100, i.stock / (i.reorder * 2.5) * 100)"></i></span>{{ i.stock }} {{ i.unit }}</td><td class="num">{{ i.unitCost | bdt }}</td><td class="num">{{ i.stock * i.unitCost | bdt }}</td>
          <td class="acts"><button class="btn btn--sm btn--outline" type="button" (click)="open(i)">Update stock</button>@if (i.stock <= i.reorder) { <button class="btn btn--sm" type="button" (click)="createPo(i)">Order</button> }</td></tr> }
      </tbody></table></div>
    } @else if (tab() === 1) {
      <div class="tbl"><table class="table"><thead><tr><th>When</th><th>Item</th><th>Type</th><th class="num">Qty</th><th>Reference</th></tr></thead><tbody>
        @for (m of inv.movements(); track m.at + m.itemId + m.type) { <tr><td>{{ m.at | date: 'd MMM, HH:mm' }}</td><td>{{ name(m.itemId) }}</td><td><app-badge [status]="m.type === 'Production use' ? 'In progress' : m.type === 'Wastage' ? 'Delayed' : m.type === 'Stock in' ? 'Completed' : 'Pending'" [plain]="true" />&nbsp;{{ m.type }}</td><td class="num">{{ m.qty > 0 ? '+' : '' }}{{ m.qty }}</td><td>{{ m.ref }}</td></tr> }
      </tbody></table></div>
    } @else {
      <div class="tbl"><table class="table"><thead><tr><th>PO</th><th>Item</th><th>Supplier</th><th class="num">Qty</th><th class="num">Est. cost</th><th>Status</th><th></th></tr></thead><tbody>
        @for (p of pos(); track p.id) { <tr><td class="strong">{{ p.id }}</td><td>{{ p.item }}</td><td>{{ p.supplier }}</td><td class="num">{{ p.qty }} {{ p.unit }}</td><td class="num">{{ p.cost | bdt }}</td><td><app-badge [status]="p.received ? 'Completed' : 'Pending'" /></td><td class="acts">@if (!p.received) { <button class="btn btn--sm" type="button" (click)="receive(p.id)">Mark received</button> }</td></tr> }
        @empty { <tr><td colspan="7" class="muted" style="padding:28px;text-align:center">No purchase orders yet. Use “Order” on a low-stock item.</td></tr> }
      </tbody></table></div>
    }
    @if (edit(); as e) {
      <app-modal [open]="true" [title]="'Update stock — ' + e.name" (closed)="edit.set(null)">
        <p class="muted small">Current stock: {{ e.stock }} {{ e.unit }}</p>
        <form (ngSubmit)="move()" class="form-grid">
          <div class="field"><label for="ty">Movement</label><select id="ty" name="ty" class="select" [(ngModel)]="mv.type"><option>Stock in</option><option>Stock out</option><option>Adjustment</option><option>Wastage</option></select></div>
          <div class="field"><label for="qt">Quantity ({{ e.unit }})</label><input id="qt" name="qt" type="number" step="0.1" class="input" [(ngModel)]="mv.qty" /><span class="hint">{{ mv.type === 'Adjustment' ? 'Use a negative number to reduce.' : '' }}</span></div>
          <div class="field full"><label for="rf">Reference / note</label><input id="rf" name="rf" class="input" [(ngModel)]="mv.ref" placeholder="Invoice, job or reason" /></div>
          <div class="full row" style="gap:10px"><button class="btn" type="submit">Save movement</button><button class="btn btn--outline" type="button" (click)="edit.set(null)">Cancel</button></div>
        </form>
      </app-modal>
    }
  `,
})
export class InventoryComponent {
  inv = inject(InventoryService); private toast = inject(ToastService);
  tab = signal(0); q = signal(''); grp = signal(''); onlyLow = signal(false); edit = signal<InventoryItem | null>(null);
  mv: { type: Movement['type']; qty: number; ref: string } = { type: 'Stock in', qty: 0, ref: '' };
  pos = signal<Array<{ id: string; itemId: string; item: string; supplier: string; qty: number; unit: string; cost: number; received: boolean }>>([]);
  groups = computed(() => [...new Set(this.inv.items().map((i) => i.group))]);
  wastage = computed(() => Math.round(this.inv.items().reduce((s, i) => s + i.wastage, 0) * 10) / 10);
  items = computed(() => this.inv.items().filter((i) => (!this.grp() || i.group === this.grp()) && (!this.onlyLow() || i.stock <= i.reorder) && (!this.q() || i.name.toLowerCase().includes(this.q().toLowerCase()))));
  min = Math.min;
  name = (id: string) => this.inv.items().find((i) => i.id === id)?.name ?? id;
  open(i: InventoryItem): void { this.mv = { type: 'Stock in', qty: 0, ref: '' }; this.edit.set(i); }
  move(): void {
    const e = this.edit()!; const q = Number(this.mv.qty);
    if (!q) { this.toast.show('Enter a quantity.', 'warn'); return; }
    if (!this.inv.move(e.id, this.mv.type, q, this.mv.ref || 'Manual entry')) { this.toast.show('Not enough stock for that movement.', 'bad'); return; }
    this.edit.set(null); this.toast.show('Stock updated', 'ok');
  }
  createPo(i: InventoryItem): void {
    const qty = Math.max(1, Math.round(i.reorder * 2 - i.stock));
    this.pos.update((l) => [{ id: 'PO-' + (5101 + l.length), itemId: i.id, item: i.name, supplier: i.supplier, qty, unit: i.unit, cost: qty * i.unitCost, received: false }, ...l]);
    this.toast.show('Purchase order created', 'ok'); this.tab.set(2);
  }
  receive(id: string): void {
    const p = this.pos().find((x) => x.id === id); if (!p) return;
    this.inv.move(p.itemId, 'Stock in', p.qty, p.id); this.pos.update((l) => l.map((x) => (x.id === id ? { ...x, received: true } : x))); this.toast.show('Received into stock', 'ok');
  }
}
