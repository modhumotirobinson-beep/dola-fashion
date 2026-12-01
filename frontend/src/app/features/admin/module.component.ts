import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { DESIGNS, PRODUCTS, productViews } from '../../core/data/catalog.data';
import { ToastService } from '../../core/services/toast.service';
import { ArtSpec } from '../../shared/ui/art';
import { ArtComponent } from '../../shared/ui/art.component';
import { BdtPipe } from '../../shared/pipes';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ModalComponent } from '../../shared/ui/modal.component';
import { ADM } from './admin.styles';
import { MODULES, ModuleCfg } from './modules.config';
import { PhotoBulkComponent, PhotoSlotDef, PhotoSlotsComponent } from './photo-manager.component';

export function downloadCsv(name: string, head: string[], rows: Array<Array<string | number>>): void {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = '﻿' + [head, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

@Component({
  selector: 'app-admin-module',
  standalone: true,
  imports: [FormsModule, DatePipe, BdtPipe, BadgeComponent, IconComponent, ModalComponent, ArtComponent, PhotoSlotsComponent, PhotoBulkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `.sum { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; @media (max-width: 800px) { grid-template-columns: repeat(2, 1fr); } } .sum .kpi b { font-size: 1.5rem; } .st { border: 0; background: transparent; padding: 0; cursor: pointer; } .note { font-size: 12.5px; color: var(--ink-3); margin-top: 12px; } .th { width: 40px; app-art { width: 40px; border: 1px solid var(--line); } } .table td.acts { display: table-cell; text-align: right; white-space: nowrap; .btn { margin-left: 6px; vertical-align: middle; } }`],
  template: `
    @if (cfg(); as c) {
      <div class="ph"><div><h1>{{ c.title }}</h1><p>{{ c.sub }}</p></div>
        <div class="row" style="gap:10px">@if (c.photos === 'product') { <button class="btn btn--sm btn--outline" type="button" (click)="bulk.set(true)"><app-icon name="camera" [size]="15" /> Add photos by category</button> }<button class="btn btn--sm btn--outline" type="button" (click)="exportCsv()"><app-icon name="download" [size]="15" /> Export Excel (CSV)</button>@if (c.fields && c.addLabel) { <button class="btn btn--sm" type="button" (click)="openAdd()">{{ c.addLabel }}</button> }</div></div>
      @if (c.summary) { <div class="sum">@for (s of c.summary; track s.l) { <div class="kpi"><span>{{ s.l }}</span><b>{{ s.fn(filtered()) }}</b></div> }</div> }
      <div class="toolbar"><input class="input" placeholder="Search…" [ngModel]="q()" (ngModelChange)="q.set($event)" />
        @if (c.filterKey) { <select class="select" [ngModel]="flt()" (ngModelChange)="flt.set($event)"><option value="">All</option>@for (o of options(); track o) { <option>{{ o }}</option> }</select> }
        <span class="muted small" style="margin-left:auto">{{ filtered().length }} of {{ rows().length }}</span></div>
      <div class="tbl"><table class="table"><thead><tr>@for (col of c.cols; track col.key) { <th [class.num]="col.kind === 'money' || col.kind === 'num'" [class.th]="col.kind === 'thumb'">{{ col.label }}</th> }<th></th></tr></thead>
        <tbody>
          @for (r of filtered(); track $index) { <tr>
            @for (col of c.cols; track col.key) { <td [class.num]="col.kind === 'money' || col.kind === 'num'" [class.strong]="col.kind === 'strong'" [class.th]="col.kind === 'thumb'">
              @switch (col.kind) {
                @case ('thumb') { @if (thumb(r); as t) { <app-art [spec]="t" ratio="3 / 4" /> } }
                @case ('money') { {{ $any(r[col.key]) | bdt }} }
                @case ('date') { {{ $any(r[col.key]) | date: 'd MMM y' }} }
                @case ('stars') { <span style="color:var(--champagne-deep)">{{ '★'.repeat($any(r[col.key])) }}</span><span style="color:var(--ivory-3)">{{ '★'.repeat(5 - $any(r[col.key])) }}</span> }
                @case ('badge') { @if (c.statusKey === col.key && c.statusCycle) { <button class="st" type="button" (click)="cycle(r)" title="Click to change status"><app-badge [status]="$any(r[col.key])" /></button> } @else { <app-badge [status]="$any(r[col.key])" /> } }
                @default { {{ r[col.key] }} }
              }</td> }
            <td class="acts">@if (c.photos && thumb(r)) { <button class="btn btn--sm btn--outline" type="button" (click)="photoRow.set(r)"><app-icon name="camera" [size]="15" /> Photos</button> } @if (c.fields) { <button class="btn btn--sm btn--ghost" type="button" (click)="remove(r)" aria-label="Remove"><app-icon name="trash" [size]="15" /></button> }</td></tr> }
          @empty { <tr><td [attr.colspan]="c.cols.length + 1" class="muted" style="padding:32px;text-align:center">Nothing matches your filters.</td></tr> }
        </tbody></table></div>
      @if (c.note) { <p class="note">{{ c.note }}</p> }
      @if (photoRow(); as pr) { <app-photo-slots [title]="'Photos — ' + $any(pr['name'])" [slots]="slotsFor(pr)" (closed)="photoRow.set(null)" /> }
      @if (bulk()) { <app-photo-bulk (closed)="bulk.set(false)" /> }
      @if (adding()) {
        <app-modal [open]="true" [title]="c.addLabel || 'Add'" (closed)="adding.set(false)">
          <form (ngSubmit)="save()" class="form-grid">
            @for (f of c.fields!; track f.key) { <div class="field" [class.full]="f.full"><label [for]="'f-' + f.key">{{ f.label }}</label>
              @if (f.type === 'select') { <select [id]="'f-' + f.key" [name]="f.key" class="select" [(ngModel)]="form[f.key]">@for (o of f.options; track o) { <option>{{ o }}</option> }</select> }
              @else { <input [id]="'f-' + f.key" [name]="f.key" class="input" [type]="f.type || 'text'" [(ngModel)]="form[f.key]" [class.is-invalid]="invalid() && f.required && !form[f.key]" /> } </div> }
            <div class="full row" style="gap:10px;margin-top:8px"><button class="btn" type="submit">Save</button><button class="btn btn--outline" type="button" (click)="adding.set(false)">Cancel</button></div>
          </form>
        </app-modal>
      }
    } @else { <h1>Module not found</h1> }
  `,
})
export class AdminModuleComponent {
  private toast = inject(ToastService);
  private key = toSignal(inject(ActivatedRoute).data.pipe(map((d) => d['module'] as string)));
  cfg = computed<ModuleCfg | undefined>(() => MODULES[this.key() ?? '']);
  rows = signal<Array<Record<string, any>>>([]);
  q = signal(''); flt = signal(''); adding = signal(false); invalid = signal(false);
  photoRow = signal<Record<string, any> | null>(null);
  bulk = signal(false);

  /** artwork/photo spec for a row's thumbnail — only rows that exist in the shop catalogue can have photos */
  thumb(r: Record<string, any>): ArtSpec | null {
    const kind = this.cfg()?.photos;
    if (kind === 'product') { const p = PRODUCTS.find((x) => x.sku === r['sku']); return p ? productViews(p)[0] : null; }
    if (kind === 'design') return DESIGNS.find((x) => x.id === r['id'])?.art ?? null;
    return null;
  }
  slotsFor(r: Record<string, any>): PhotoSlotDef[] {
    if (this.cfg()?.photos === 'design') {
      const a = DESIGNS.find((x) => x.id === r['id'])!.art;
      return [{ label: 'Design photo', hint: 'Portrait photo of the finished design', key: a.photo!, spec: a }];
    }
    const p = PRODUCTS.find((x) => x.sku === r['sku'])!;
    const hints: Array<[string, string]> = [['Front (main image)', 'Full length, facing camera. Add this one first.'], ['Second angle', 'Shown when a customer hovers over the product'], ['Back', 'Back view'], ['Fabric close-up', 'Fabric or embroidery detail']];
    return productViews(p).map((v, i) => ({ label: hints[i][0], hint: hints[i][1], key: v.photo!, spec: v }));
  }
  form: Record<string, any> = {};
  constructor() { queueMicrotask(() => this.rows.set((this.cfg()?.rows ?? []).map((r) => ({ ...r })))); }
  options = computed(() => { const k = this.cfg()?.filterKey; return k ? [...new Set(this.rows().map((r) => String(r[k])))] : []; });
  filtered = computed(() => {
    const q = this.q().toLowerCase(); const k = this.cfg()?.filterKey; const f = this.flt();
    return this.rows().filter((r) => (!f || !k || String(r[k]) === f) && (!q || Object.values(r).some((v) => String(v).toLowerCase().includes(q))));
  });
  openAdd(): void { this.form = {}; for (const f of this.cfg()!.fields!) if (f.type === 'select') this.form[f.key] = f.options![0]; this.invalid.set(false); this.adding.set(true); }
  save(): void {
    const c = this.cfg()!; const bad = c.fields!.some((f) => f.required && !String(this.form[f.key] ?? '').trim());
    if (bad) { this.invalid.set(true); this.toast.show('Please fill the required fields.', 'warn'); return; }
    const n = this.rows().length + 1; const row: Record<string, any> = { ...this.form };
    row[c.idKey] = row[c.idKey] ?? (c.idKey === 'sku' ? 'DF-NEW-' + (100 + n) : c.idKey === 'id' ? (this.key() === 'designs' ? 'DF-D-' + (1018 + n) : (this.key() === 'customers' ? 'DF-C-' + (262 + n).toString().padStart(5, '0') : (this.key()!.slice(0, 2).toUpperCase() + '-' + (900 + n)))) : 'N-' + n);
    for (const col of c.cols) if (row[col.key] === undefined) row[col.key] = col.kind === 'money' || col.kind === 'num' ? 0 : col.kind === 'date' ? new Date().toISOString().slice(0, 10) : col.kind === 'badge' ? (c.statusCycle?.[0] ?? 'New') : '—';
    for (const f of c.fields!) if (f.type === 'number') row[f.key] = Number(row[f.key]) || 0;
    this.rows.update((l) => [row, ...l]); this.adding.set(false); this.toast.show('Saved (demo — not persisted)', 'ok');
  }
  remove(r: Record<string, any>): void { const id = this.cfg()!.idKey; this.rows.update((l) => l.filter((x) => x[id] !== r[id])); this.toast.show('Removed', 'ok'); }
  cycle(r: Record<string, any>): void {
    const c = this.cfg()!; const cy = c.statusCycle!; const k = c.statusKey!; const id = c.idKey;
    this.rows.update((l) => l.map((x) => (x[id] === r[id] ? { ...x, [k]: cy[(cy.indexOf(x[k]) + 1) % cy.length] } : x)));
  }
  exportCsv(): void { const c = this.cfg()!; const cols = c.cols.filter((x) => x.kind !== 'thumb'); downloadCsv(this.key() + '.csv', cols.map((x) => x.label), this.filtered().map((r) => cols.map((x) => r[x.key] ?? ''))); }
}
