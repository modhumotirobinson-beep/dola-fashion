import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { MEASURE_GROUPS } from '../../core/data/ops.data';
import { MeasureService } from '../../core/services/measure.service';
import { ToastService } from '../../core/services/toast.service';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ACC } from './account.styles';

@Component({
  selector: 'app-acc-measurements',
  standalone: true,
  imports: [RouterLink, DatePipe, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ACC, `
    .profiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; @media (max-width: 1000px) { grid-template-columns: repeat(2, 1fr); } @media (max-width: 560px) { grid-template-columns: 1fr; } }
    .pc { display: grid; gap: 8px; padding: 24px; background: var(--white); border: 1px solid var(--line); transition: all var(--t-fast); &:hover { border-color: var(--charcoal); } h4 { margin: 0; font-size: 1.3rem; } p { margin: 0; font-size: 13px; color: var(--ink-3); } }
    .priv { display: flex; gap: 12px; padding: 14px 18px; background: var(--champagne-soft); font-size: 13px; color: var(--ink-2); margin-bottom: 24px; app-icon { color: var(--champagne-deep); flex: none; } }
    .seg { display: inline-flex; border: 1px solid var(--line-strong); button { padding: 8px 16px; border: 0; background: transparent; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; &.on { background: var(--charcoal); color: var(--ivory); } } }
    .grp { margin-top: 28px; h4 { font-size: 1rem; margin-bottom: 10px; } .vals { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; border-top: 1px solid var(--line); @media (max-width: 800px) { grid-template-columns: repeat(2, 1fr); } div { padding: 12px 0; border-bottom: 1px solid var(--line); } span { display: block; font-size: 11.5px; color: var(--ink-3); } b { font-family: var(--font-display); font-weight: 400; font-size: 1.35rem; } } }
    .ver { display: grid; gap: 0; li { display: grid; grid-template-columns: 70px 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); b { color: var(--champagne-deep); } p { margin: 2px 0 0; font-size: 13px; color: var(--ink-3); } } }
    .chain { display: flex; gap: 8px; flex-wrap: wrap; margin: 4px 0 0; font-size: 12.5px; span { padding: 5px 12px; background: var(--ivory-3); color: var(--ink-3); &.on { background: var(--charcoal); color: var(--ivory); } &.done { background: var(--champagne); color: var(--charcoal); } } }
  `],
  template: `
    @if (p(); as m) {
      <a routerLink="/account/measurements" class="link small">← All profiles</a>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin:14px 0 6px"><div><h2 style="margin:0">{{ m.name }}</h2><p class="sub" style="margin:4px 0 0">{{ m.id }} · {{ m.fit }} fit · version {{ m.history[0].version }} · measured {{ m.date | date: 'd MMM y' }} by {{ m.staff }}</p></div><app-badge [status]="m.status" /></div>
      <div class="chain" style="margin-bottom:24px"><span [class.done]="true">Measured by staff</span><span [class.done]="m.status !== 'Pending customer approval'" [class.on]="m.status === 'Pending customer approval'">Your approval</span><span [class.done]="m.status === 'Approved'" [class.on]="m.status === 'Pending admin approval'">Admin verification</span></div>
      @if (m.status === 'Pending customer approval') { <div class="panel box" style="margin-bottom:24px;border-color:var(--champagne-deep)"><h4>Please check these numbers</h4><p class="muted" style="margin:6px 0 16px">Confirm that the measurements below are correct. Production won’t start until you approve.</p><button class="btn" type="button" (click)="approve(m.id)">I approve these measurements</button></div> }
      <div class="panel box">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px"><div class="seg"><button type="button" [class.on]="unit() === 'in'" (click)="unit.set('in')">Inches</button><button type="button" [class.on]="unit() === 'cm'" (click)="unit.set('cm')">Centimetres</button></div><button class="btn btn--outline btn--sm" type="button" (click)="sheet(m.id)"><app-icon name="download" [size]="16" /> Measurement sheet (PDF)</button></div>
        @for (g of groups; track g.id) { <div class="grp"><h4>{{ g.title }}</h4><div class="vals">@for (f of g.fields; track f.key) { @if (m.values[f.key] !== undefined) { <div><span>{{ f.label }}</span><b>{{ show(m.values[f.key], m.unit) }}</b></div> } }</div></div> }
        <div class="grp"><h4>Preferences</h4><div class="vals"><div><span>Fit</span><b>{{ m.fit }}</b></div><div><span>Length</span><b>{{ m.preferences.length }}</b></div><div><span>Sleeve</span><b>{{ m.preferences.sleeve }}</b></div></div>@if (m.preferences.notes) { <p class="muted small" style="margin-top:12px">{{ m.preferences.notes }}</p> }</div>
      </div>
      <div class="panel box" style="margin-top:20px"><h4>Update history</h4><ul class="ver">@for (v of m.history; track v.version) { <li><b>v{{ v.version }}</b><div>{{ v.note }}<p>{{ v.date | date: 'd MMM y' }} · {{ v.by }}</p></div></li> }</ul></div>
    } @else if (id()) { <h2>Profile not found</h2><a routerLink="/account/measurements" class="link">Back</a> }
    @else {
      <h2>My measurements</h2><p class="sub">Save several profiles — Regular Fit, Loose Fit, Special Occasion Fit — and reuse them on any order.</p>
      <div class="priv"><app-icon name="lock" [size]="18" /><span>Your measurements are private. They’re visible only to you, the specialist assigned to your appointment (for that task) and the team making your garment.</span></div>
      <div class="profiles">@for (m of ms.profiles(); track m.id) { <a class="pc" [routerLink]="['/account/measurements', m.id]"><div style="display:flex;justify-content:space-between;align-items:flex-start"><h4>{{ m.name }}</h4><app-badge [status]="m.status" /></div><p>{{ m.id }} · {{ m.fit }} fit</p><p>Measured {{ m.date | date: 'd MMM y' }} by {{ m.staff }}</p><p>Version {{ m.history[0].version }}</p></a> }</div>
    }
  `,
})
export class AccMeasurementsComponent {
  ms = inject(MeasureService); private toast = inject(ToastService);
  groups = MEASURE_GROUPS; unit = signal<'in' | 'cm'>('in');
  id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((m) => m.get('id'))));
  p = computed(() => (this.id() ? this.ms.get(this.id()!) : null));
  show(v: number, from: 'in' | 'cm'): string { const x = this.unit() === from ? v : from === 'in' ? v * 2.54 : v / 2.54; return (Math.round(x * 10) / 10).toString() + (this.unit() === 'in' ? '″' : ' cm'); }
  approve(id: string): void { this.ms.customerApprove(id); this.toast.show('Thank you — sent for final verification', 'ok'); }
  sheet(id: string): void {
    const m = this.ms.get(id); if (!m) return;
    const rows = this.groups.map((g) => `<h3>${g.title}</h3><table>${g.fields.filter((f) => m.values[f.key] !== undefined).map((f) => `<tr><td>${f.label}</td><td>${this.show(m.values[f.key], m.unit)}</td></tr>`).join('')}</table>`).join('');
    const w = window.open('', '_blank');
    if (!w) { this.toast.show('Allow pop-ups to open the sheet.', 'warn'); return; }
    w.document.write(`<html><head><title>${m.id}</title><style>body{font-family:Georgia,serif;padding:40px;color:#252525}h1{font-weight:400;letter-spacing:.2em}table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #ddd}td:last-child{text-align:right}small{color:#777}</style></head><body><h1>DOLA FASHION</h1><p><b>Measurement sheet</b> ${m.id} — ${m.name} (${m.fit} fit, v${m.history[0].version})<br><small>Measured ${m.date} by ${m.staff} · Status: ${m.status}</small></p>${rows}<p><small>Preview sheet. ${m.preferences.length} · ${m.preferences.sleeve}. ${m.preferences.notes}</small></p><script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  }
}
