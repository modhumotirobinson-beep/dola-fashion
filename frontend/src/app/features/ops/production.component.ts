import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductionJob } from '../../core/models/models';
import { FactoryService } from '../../core/services/factory.service';
import { InventoryService } from '../../core/services/inventory.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../../shared/pipes';
import { ArtComponent } from '../../shared/ui/art.component';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { ModalComponent } from '../../shared/ui/modal.component';
import { ADM } from '../admin/admin.styles';

@Component({
  selector: 'app-production',
  standalone: true,
  imports: [FormsModule, DatePipe, BdtPipe, ArtComponent, BadgeComponent, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `
    .board { display: grid; grid-auto-flow: column; grid-auto-columns: 232px; gap: 12px; overflow-x: auto; padding-bottom: 14px; align-items: start; }
    .col { background: #ece6db; padding: 10px; min-height: 120px; h4 { font-family: var(--font-body); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-2); margin: 4px 4px 10px; display: flex; justify-content: space-between; } h4 b { background: var(--white); padding: 0 8px; font-weight: 500; } }
    .job { display: grid; grid-template-columns: 44px 1fr; gap: 10px; width: 100%; text-align: left; background: var(--white); border: 1px solid var(--line); padding: 10px; margin-bottom: 8px; cursor: pointer; &:hover { border-color: var(--charcoal); } &.late { border-left: 3px solid var(--bad); } b { font-size: 12.5px; font-weight: 500; line-height: 1.3; display: block; } small { font-size: 11px; color: var(--ink-3); display: block; } }
    .dgrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 24px; margin: 16px 0; div { padding: 9px 0; border-bottom: 1px solid var(--line); display: flex; justify-content: space-between; gap: 12px; font-size: 13px; } span { color: var(--ink-3); } }
    .stepper { display: flex; flex-wrap: wrap; gap: 4px; margin: 12px 0 4px; i { font-style: normal; font-size: 10.5px; padding: 4px 8px; background: var(--ivory-3); color: var(--ink-3); &.d { background: var(--champagne); color: var(--charcoal); } &.c { background: var(--charcoal); color: var(--ivory); } } }
    .qc { margin: 8px 0; li { padding: 10px 0; border-bottom: 1px solid var(--line); } }
    .alert { padding: 12px 14px; font-size: 13px; margin: 10px 0; background: var(--bad-soft); color: var(--bad); }
  `],
  template: `
    <div class="ph"><div><h1>Production</h1><p>{{ fs.active().length }} active jobs · {{ fs.delayed().length }} delayed · an order cannot reach “Ready for Delivery” without QC approval</p></div>
      <div class="row" style="gap:10px"><select class="select" style="height:38px" [ngModel]="tailor()" (ngModelChange)="tailor.set($event)"><option value="">All tailors</option>@for (t of tailors(); track t) { <option>{{ t }}</option> }</select></div></div>
    @if (fs.delayed().length) { <div class="alert"><b>Delay alert:</b> {{ delayedText() }}</div> }
    <div class="board">
      @for (c of cols(); track c.index) { <section class="col"><h4>{{ c.stage }} <b>{{ c.jobs.length }}</b></h4>
        @for (j of c.jobs; track j.id) { <button type="button" class="job" [class.late]="fs.isDelayed(j)" (click)="sel.set(j.id)"><app-art [spec]="j.art" ratio="3 / 4" /><div><b>{{ j.title }}</b><small>{{ j.id }} · {{ j.tailor }}</small><small>Due {{ j.due | date: 'd MMM' }}{{ j.priority === 'Rush' ? ' · Rush' : '' }}</small></div></button> }</section> }
    </div>
    @if (job(); as j) {
      <app-modal [open]="true" [title]="j.id + ' · ' + j.title" size="wide" (closed)="sel.set('')">
        <div style="display:flex;gap:8px;flex-wrap:wrap"><app-badge [status]="stageName(j)" />@if (j.priority === 'Rush') { <app-badge status="Rush" /> }@if (fs.isDelayed(j)) { <app-badge status="Delayed" /> }@if (j.qcApproved) { <app-badge status="Approved" /> }</div>
        <div class="stepper">@for (s of fs.stages; track s; let i = $index) { <i [class.d]="i < j.stage" [class.c]="i === j.stage">{{ s }}</i> }</div>
        <div class="dgrid"><div><span>Production ID</span>{{ j.id }}</div><div><span>Order ID</span>{{ j.orderId }}</div><div><span>Customer ID</span>{{ j.customerId }}</div><div><span>Design ID</span>{{ j.designId }}</div><div><span>Measurement ID</span>{{ j.measurementId }}</div><div><span>Expected completion</span>{{ j.due | date: 'd MMM y' }}</div><div><span>Tailor</span>{{ j.tailor }}</div><div><span>Production manager</span>{{ j.manager }}</div><div><span>Production cost</span>{{ j.cost | bdt }}</div></div>
        <h4>Material allocation</h4>
        <ul class="qc">@for (m of j.materials; track m.item) { <li style="display:flex;justify-content:space-between;font-size:13px"><span>{{ m.item }}</span><b>{{ m.qty }} {{ m.unit }} <small class="muted">{{ j.consumed ? '· deducted from inventory' : '· reserved' }}</small></b></li> }</ul>
        <h4 style="margin-top:20px">Quality control checklist</h4>
        <ul class="qc">@for (q of j.qc; track q.label; let i = $index) { <li><label class="check"><input type="checkbox" [checked]="q.ok" [disabled]="j.stage < 7 || j.stage > 7" (change)="fs.toggleQc(j.id, i)" /><span>{{ q.label }}</span></label></li> }</ul>
        @if (j.stage < 7) { <p class="muted small">The checklist unlocks when the job reaches Quality Check.</p> }
        <div class="row row--wrap" style="gap:10px;margin-top:18px">
          @if (j.stage < 9) { <button class="btn" type="button" (click)="advance(j.id)">Move to {{ fs.stages[j.stage + 1] }}</button> } @else { <span class="badge badge--ok">Ready for delivery</span> }
          @if (j.stage === 7) { <button class="btn btn--outline" type="button" (click)="approve(j.id)">Approve QC</button><button class="btn btn--ghost" type="button" (click)="fail(j.id)">Fail QC — back to Finishing</button> }
        </div>
      </app-modal>
    }
  `,
})
export class ProductionComponent {
  fs = inject(FactoryService); private toast = inject(ToastService); private inv = inject(InventoryService);
  sel = signal(''); tailor = signal('');
  tailors = computed(() => [...new Set(this.fs.jobs().map((j) => j.tailor))]);
  cols = computed(() => this.fs.byStage().map((c) => ({ ...c, jobs: c.jobs.filter((j) => !this.tailor() || j.tailor === this.tailor()) })));
  job = computed<ProductionJob | undefined>(() => this.fs.jobs().find((j) => j.id === this.sel()));
  delayedText = computed(() => this.fs.delayed().map((j) => j.id).join(', ') + ' past expected completion.');
  stageName = (j: ProductionJob) => this.fs.stages[j.stage];
  advance(id: string): void { const r = this.fs.advance(id); if (!r.ok) this.toast.show(r.reason ?? 'Cannot advance.', 'bad', 5200); else this.toast.show(r.note ?? 'Stage updated', 'ok'); }
  approve(id: string): void { const r = this.fs.approveQc(id); this.toast.show(r.ok ? 'QC approved — job may proceed to Packaging' : r.reason ?? 'Not approved', r.ok ? 'ok' : 'bad', 4800); }
  fail(id: string): void { this.fs.failQc(id); this.toast.show('QC failed — returned to Finishing', 'warn'); }
}
