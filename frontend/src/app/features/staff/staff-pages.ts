import { DatePipe } from '@angular/common';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { GARMENT_TEMPLATES, MEASURE_GROUPS, STAFF, isoDay } from '../../core/data/ops.data';
import { Booking } from '../../core/models/models';
import { ActivityService } from '../../core/services/activity.service';
import { BookingService } from '../../core/services/booking.service';
import { MeasureService } from '../../core/services/measure.service';
import { SessionService } from '../../core/services/session.service';
import { ToastService } from '../../core/services/toast.service';
import { AgoPipe } from '../../shared/pipes';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { STF } from './staff.styles';

const mask = (p: string) => (p.length > 4 ? p.slice(0, 5) + ' ••• ' + p.slice(-3) : p);

// ───────── Today ─────────
@Component({
  selector: 'app-staff-today', standalone: true, imports: [RouterLink, DatePipe, AgoPipe, BadgeComponent, IconComponent], changeDetection: ChangeDetectionStrategy.OnPush, styles: [STF],
  template: `
    <h2>Good day, {{ first }}</h2><p class="sub">{{ today | date: 'EEEE, d MMMM' }}</p>
    <div class="kpis"><div class="k"><span>Today</span><b>{{ todays().length }}</b></div><div class="k"><span>Upcoming</span><b>{{ upcoming().length }}</b></div><div class="k"><span>Pending</span><b>{{ pending().length }}</b></div><div class="k"><span>Completed</span><b>{{ done().length }}</b></div></div>
    @if (notes().length) { <div class="vc" style="background:var(--champagne-soft);border-color:var(--champagne)"><b>Notifications</b>@for (n of notes(); track n.at) { <p>{{ n.text }} <small>· {{ n.at | ago }}</small></p> }</div> }
    <h3 style="margin:8px 0 12px">Today’s appointments</h3>
    @for (b of todays(); track b.id) { <a class="vc" [routerLink]="['/staff/visit', b.id]"><div class="t"><div><div class="time">{{ b.slot.split(' – ')[0] }}</div><small>{{ b.slot }}</small></div><app-badge [status]="b.status" /></div><p><b>{{ b.customerName.split(' ')[0] }}</b> · {{ b.category }}</p><p><app-icon name="pin" [size]="14" /> {{ b.area }}</p></a> }
    @empty { <div class="vc"><p>No visits today. Enjoy the quiet.</p></div> }
  `,
})
export class StaffTodayComponent {
  private bs = inject(BookingService); private act = inject(ActivityService); private u = inject(SessionService).staff;
  today = new Date(); first = this.u.name.split(' ')[0];
  mine = computed(() => this.bs.bookings().filter((b) => b.staffId === this.u.id && b.status !== 'Cancelled'));
  todays = computed(() => this.mine().filter((b) => b.date === isoDay(0) && b.status !== 'Completed').sort((a, b) => a.slot.localeCompare(b.slot)));
  upcoming = computed(() => this.mine().filter((b) => b.date > isoDay(0)));
  pending = computed(() => this.mine().filter((b) => ['Assigned', 'Accepted'].includes(b.status)));
  done = computed(() => this.mine().filter((b) => b.status === 'Completed'));
  notes = computed(() => this.act.feed().filter((a) => a.audience === 'staff').slice(0, 3));
}

// ───────── Schedule ─────────
@Component({
  selector: 'app-staff-schedule', standalone: true, imports: [RouterLink, DatePipe, BadgeComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [STF, `.seg { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--line-strong); margin-bottom: 16px; button { padding: 12px 4px; border: 0; background: var(--white); font-size: 12px; &.on { background: var(--charcoal); color: var(--ivory); } } }`],
  template: `
    <h2>My visits</h2><p class="sub">Assigned customers appear only for the visits you’re responsible for.</p>
    <div class="seg"><button type="button" [class.on]="t() === 'up'" (click)="t.set('up')">Upcoming</button><button type="button" [class.on]="t() === 'pend'" (click)="t.set('pend')">Pending</button><button type="button" [class.on]="t() === 'done'" (click)="t.set('done')">Completed</button></div>
    @for (b of list(); track b.id) { <a class="vc" [routerLink]="['/staff/visit', b.id]"><div class="t"><div><b>{{ b.date | date: 'EEE d MMM' }}</b><br><small>{{ b.slot }}</small></div><app-badge [status]="b.status" /></div><p><b>{{ b.customerName.split(' ')[0] }}</b> · {{ b.category }} · {{ b.area }}</p></a> } @empty { <div class="vc"><p>Nothing here.</p></div> }`,
})
export class StaffScheduleComponent {
  private bs = inject(BookingService); private u = inject(SessionService).staff; t = signal<'up' | 'pend' | 'done'>('up');
  list = computed(() => { const m = this.bs.bookings().filter((b) => b.staffId === this.u.id && b.status !== 'Cancelled'); const t = this.t();
    return (t === 'done' ? m.filter((b) => b.status === 'Completed' || b.status === 'Measurement submitted') : t === 'pend' ? m.filter((b) => ['Assigned', 'Accepted'].includes(b.status)) : m.filter((b) => b.date >= isoDay(0) && !['Completed', 'Measurement submitted'].includes(b.status))).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot)); });
}

// ───────── Visit workflow ─────────
interface Flags { contacted: boolean; formSaved: boolean; approved: boolean; }
const STEPS = ['Receive assignment', 'Accept assignment', 'Contact customer', 'Confirm appointment', 'Start visit', 'Complete measurement form', 'Obtain customer approval', 'Submit measurement', 'Complete visit'];
@Component({
  selector: 'app-staff-visit', standalone: true, imports: [NgTemplateOutlet, FormsModule, RouterLink, DatePipe, BadgeComponent, IconComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [STF, `
    .steps { display: grid; gap: 0; margin: 18px 0; li { display: grid; grid-template-columns: 28px 1fr; gap: 12px; padding: 9px 0; font-size: 13.5px; color: var(--ink-3); span { width: 24px; height: 24px; border-radius: 50%; border: 1px solid var(--line-strong); display: grid; place-items: center; font-size: 11px; background: var(--white); } &.d { color: var(--ink-2); span { background: var(--champagne); border-color: var(--champagne); } } &.c { color: var(--ink); font-weight: 500; span { background: var(--charcoal); color: var(--ivory); border-color: var(--charcoal); } } } }
    .seg { display: inline-grid; grid-auto-flow: column; border: 1px solid var(--line-strong); button { padding: 10px 16px; border: 0; background: var(--white); font-size: 12px; text-transform: uppercase; letter-spacing: .08em; &.on { background: var(--charcoal); color: var(--ivory); } } }
    .fl { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 10px 0 18px; label { font-size: 12px; color: var(--ink-2); display: block; margin-bottom: 4px; } input { width: 100%; height: 48px; font-size: 16px; text-align: center; border: 1px solid var(--line-strong); background: var(--white); &.bad { border-color: var(--bad); } } }
    .info div { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 13.5px; span { color: var(--ink-3); } }
  `],
  template: `
    <a routerLink="/staff" class="link small">← Back</a>
    @if (b(); as b) {
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin:12px 0"><div><h2>{{ b.customerName.split(' ')[0] }} · {{ b.category }}</h2><p class="sub" style="margin:0">{{ b.id }}</p></div><app-badge [status]="b.status" /></div>
      <div class="vc info" style="cursor:default"><div><span>When</span><b>{{ b.date | date: 'EEE d MMM' }} · {{ b.slot }}</b></div><div><span>Area</span>{{ b.area }}</div><div><span>Address</span><b style="text-align:right">{{ b.address }}</b></div><div><span>Phone</span>{{ phone(b) }}</div>@if (b.fabric || b.neckline) { <div><span>Requested</span><span style="color:var(--ink)">{{ b.neckline }} neck, {{ b.sleeve }} sleeve, {{ b.length }}</span></div> }</div>
      <p class="muted small">Only the details needed for this visit are shown. Customer numbers are masked and calls go through the Dola line (simulated).</p>
      <ol class="steps">@for (s of steps; track s; let i = $index) { <li [class.d]="i < idx()" [class.c]="i === idx()"><span>{{ i < idx() ? '✓' : i + 1 }}</span>{{ s }}</li> }</ol>

      @switch (idx()) {
        @case (1) { <button class="btn bigbtn" type="button" (click)="accept(b)">Accept assignment</button> }
        @case (2) { <button class="btn bigbtn" type="button" (click)="contact(b)"><app-icon name="phone" [size]="18" /> Call customer (Dola line)</button> }
        @case (3) { <button class="btn bigbtn" type="button" (click)="confirm(b)">Appointment confirmed with customer</button> }
        @case (4) { <button class="btn bigbtn" type="button" (click)="start(b)">Start visit</button> }
        @case (5) { <ng-container [ngTemplateOutlet]="form" /> }
        @case (6) { <ng-container [ngTemplateOutlet]="form" /> }
        @case (7) { <ng-container [ngTemplateOutlet]="form" /> }
        @case (8) { <button class="btn bigbtn" type="button" (click)="complete(b)">Complete visit</button> }
        @case (9) { <div class="vc"><b>Visit complete</b><p>Thank you. Measurements go to the customer for confirmation and then to admin verification.</p></div> }
      }

      <ng-template #form>
        <div class="vc" style="cursor:default">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><b>Measurement form</b><div class="seg"><button type="button" [class.on]="unit() === 'in'" (click)="unit.set('in')">in</button><button type="button" [class.on]="unit() === 'cm'" (click)="unit.set('cm')">cm</button></div></div>
          <div class="field" style="margin-top:12px"><label for="tp">Garment template</label><select id="tp" class="select" [ngModel]="tpl()" (ngModelChange)="tpl.set($event)">@for (t of templates; track t.id) { <option [value]="t.id">{{ t.name }}</option> }</select></div>
          @if (prev(); as p) { <button class="btn btn--sm btn--outline" type="button" (click)="reuse(p)" style="margin-bottom:10px">Reuse previous measurement ({{ p.name }})</button> }
          @for (g of groups(); track g.id) { <h4 style="margin:12px 0 0">{{ g.title }}</h4><div class="fl">@for (f of g.fields; track f.key) { <div><label [for]="'m-' + f.key">{{ f.label }}</label><input [id]="'m-' + f.key" type="number" inputmode="decimal" step="0.1" [class.bad]="showErr() && !vals()[f.key]" [ngModel]="vals()[f.key]" (ngModelChange)="setVal(f.key, $event)" /></div> }</div> }
          <div class="form-grid"><div class="field"><label for="pn">Profile name</label><input id="pn" class="input" [ngModel]="pname()" (ngModelChange)="pname.set($event)" /></div><div class="field"><label for="ft">Fit preference</label><select id="ft" class="select" [ngModel]="fit()" (ngModelChange)="fit.set($event)"><option>Slim</option><option>Regular</option><option>Loose</option></select></div>
            <div class="field"><label for="ln">Preferred length</label><select id="ln" class="select" [ngModel]="len()" (ngModelChange)="len.set($event)"><option>Knee length</option><option>Mid-calf</option><option>Ankle length</option><option>Floor length</option></select></div><div class="field"><label for="sl">Sleeve style</label><select id="sl" class="select" [ngModel]="sleeve()" (ngModelChange)="sleeve.set($event)"><option>Sleeveless</option><option>Short</option><option>Three-quarter</option><option>Full</option></select></div>
            <div class="field full"><label for="nt">Special instructions</label><textarea id="nt" class="textarea" rows="2" [ngModel]="notes()" (ngModelChange)="notes.set($event)"></textarea></div></div>
          @if (idx() === 5) { <button class="btn bigbtn" type="button" (click)="saveForm(b)">Save measurement form</button> }
          @if (idx() === 6) { <div class="vc" style="background:var(--champagne-soft);cursor:default;margin-top:12px"><b>Hand the device to the customer</b><p>Ask her to review the values and confirm.</p><label class="check" style="margin:10px 0"><input type="checkbox" [ngModel]="approved()" (ngModelChange)="approved.set($event)" /><span>The customer has reviewed these measurements and approves them.</span></label><button class="btn bigbtn" type="button" [disabled]="!approved()" (click)="approve(b)">Record customer approval</button></div> }
          @if (idx() === 7) { <button class="btn bigbtn" type="button" (click)="submit(b)">Submit measurement</button> }
        </div>
      </ng-template>
    } @else { <h2>Visit not found</h2> }
  `,
})
export class StaffVisitComponent {
  private bs = inject(BookingService); private ms = inject(MeasureService); private toast = inject(ToastService); private u = inject(SessionService).staff;
  private id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((m) => m.get('id'))));
  steps = STEPS; templates = GARMENT_TEMPLATES;
  b = computed(() => this.bs.bookings().find((x) => x.id === this.id() && x.staffId === this.u.id));
  flags = signal<Record<string, Flags>>({});
  flag = computed<Flags>(() => this.flags()[this.id() ?? ''] ?? { contacted: false, formSaved: false, approved: false });
  idx = computed(() => {
    const b = this.b(); if (!b) return 0; const f = this.flag();
    switch (b.status) { case 'Assigned': return 1; case 'Accepted': return f.contacted ? 3 : 2; case 'Confirmed': return 4; case 'In progress': return !f.formSaved ? 5 : !f.approved ? 6 : 7; case 'Measurement submitted': return 8; case 'Completed': return 9; default: return 0; }
  });
  unit = signal<'in' | 'cm'>('in'); tpl = signal('kurti'); vals = signal<Record<string, number>>({}); showErr = signal(false);
  pname = signal('Regular Fit'); fit = signal<'Slim' | 'Regular' | 'Loose'>('Regular'); len = signal('Knee length'); sleeve = signal('Three-quarter'); notes = signal(''); approved = signal(false);
  groups = computed(() => { const ids = this.templates.find((t) => t.id === this.tpl())?.groups ?? []; return MEASURE_GROUPS.filter((g) => ids.includes(g.id)); });
  prev = computed(() => this.ms.profiles().find((p) => p.status === 'Approved' && this.b()?.customerName === 'Nusrat Jahan'));
  constructor() { effect(() => { const c = this.b()?.category; if (c) this.tpl.set(c === 'Three Piece' ? 'three-piece' : c === 'Kurti' ? 'kurti' : 'dress'); }, { allowSignalWrites: true }); }
  phone = (b: Booking) => mask(b.phone);
  private setFlag(p: Partial<Flags>): void { const k = this.id() ?? ''; this.flags.update((m) => ({ ...m, [k]: { ...this.flag(), ...p } })); }
  setVal(k: string, v: number | null): void { this.vals.update((m) => ({ ...m, [k]: Number(v) || 0 })); }
  accept(b: Booking): void { this.bs.setStatus(b.id, 'Accepted'); this.toast.show('Assignment accepted', 'ok'); }
  contact(b: Booking): void { this.setFlag({ contacted: true }); this.toast.show('Connecting via the Dola Fashion line (simulated)', 'info'); }
  confirm(b: Booking): void { this.bs.setStatus(b.id, 'Confirmed'); this.toast.show('Appointment confirmed', 'ok'); }
  start(b: Booking): void { this.bs.setStatus(b.id, 'In progress'); this.toast.show('Visit started', 'ok'); }
  reuse(p: { values: Record<string, number>; unit: 'in' | 'cm'; fit: 'Slim' | 'Regular' | 'Loose'; name: string }): void { this.vals.set({ ...p.values }); this.unit.set(p.unit); this.fit.set(p.fit); this.pname.set(p.name); this.toast.show('Previous values loaded — re-check each one with the customer', 'info', 4500); }
  saveForm(b: Booking): void {
    const missing = this.groups().flatMap((g) => g.fields).filter((f) => !(this.vals()[f.key] > 0));
    if (missing.length) { this.showErr.set(true); this.toast.show(`${missing.length} measurement${missing.length > 1 ? 's' : ''} still empty.`, 'warn'); return; }
    this.setFlag({ formSaved: true }); this.toast.show('Form saved — now get the customer’s approval', 'ok');
  }
  approve(b: Booking): void { this.setFlag({ approved: true }); this.toast.show('Customer approval recorded', 'ok'); }
  submit(b: Booking): void {
    const keys = new Set(this.groups().flatMap((g) => g.fields.map((f) => f.key))); const values: Record<string, number> = {};
    for (const [k, v] of Object.entries(this.vals())) if (keys.has(k)) values[k] = v;
    const id = this.ms.submit(values, this.unit(), this.u.name, this.fit(), this.pname(), { length: this.len(), sleeve: this.sleeve(), notes: this.notes() });
    this.bs.setStatus(b.id, 'Measurement submitted'); this.toast.show(`Submitted as ${id} — sent to the customer for confirmation`, 'ok', 4500);
  }
  complete(b: Booking): void { this.bs.setStatus(b.id, 'Completed'); this.toast.show('Visit completed', 'ok'); }
}

// ───────── Attendance & leave ─────────
@Component({
  selector: 'app-staff-attendance', standalone: true, imports: [FormsModule, DatePipe, BadgeComponent], changeDetection: ChangeDetectionStrategy.OnPush, styles: [STF],
  template: `
    <h2>Attendance</h2><p class="sub">Check in when you begin your day, check out when you finish.</p>
    <div class="vc" style="cursor:default"><div class="t"><div><b>{{ checkedIn() ? 'Checked in' : 'Not checked in' }}</b><p>{{ checkedIn() ? 'Since ' + (at() | date: 'HH:mm') : 'Tap to start your day' }}</p></div></div><button class="btn bigbtn" type="button" style="margin-top:14px" (click)="toggle()">{{ checkedIn() ? 'Check out' : 'Check in' }}</button></div>
    <h3 style="margin:24px 0 10px">Request leave</h3>
    <div class="vc" style="cursor:default"><div class="form-grid"><div class="field"><label for="f">From</label><input id="f" type="date" class="input" [(ngModel)]="lv.from" /></div><div class="field"><label for="t">To</label><input id="t" type="date" class="input" [(ngModel)]="lv.to" /></div><div class="field full"><label for="r">Reason</label><input id="r" class="input" [(ngModel)]="lv.reason" /></div></div><button class="btn bigbtn" type="button" style="margin-top:12px" (click)="request()">Submit request</button></div>
    @for (l of leaves(); track l.id) { <div class="vc" style="cursor:default"><div class="t"><div><b>{{ l.from | date: 'd MMM' }} – {{ l.to | date: 'd MMM' }}</b><p>{{ l.reason }}</p></div><app-badge [status]="l.status" /></div></div> }`,
})
export class StaffAttendanceComponent {
  private toast = inject(ToastService);
  checkedIn = signal(true); at = signal(new Date(new Date().setHours(9, 2)));
  lv = { from: '', to: '', reason: '' };
  leaves = signal([{ id: 1, from: isoDay(-20), to: isoDay(-19), reason: 'Family event', status: 'Approved' }]);
  toggle(): void { this.checkedIn.update((v) => !v); this.at.set(new Date()); this.toast.show(this.checkedIn() ? 'Checked in' : 'Checked out', 'ok'); }
  request(): void {
    if (!this.lv.from || !this.lv.to || this.lv.to < this.lv.from || this.lv.reason.trim().length < 3) { this.toast.show('Choose valid dates and a reason.', 'warn'); return; }
    this.leaves.update((l) => [{ id: Date.now(), ...this.lv, status: 'Pending' }, ...l]); this.lv = { from: '', to: '', reason: '' }; this.toast.show('Leave request sent to your manager', 'ok');
  }
}

// ───────── Performance ─────────
@Component({
  selector: 'app-staff-performance', standalone: true, imports: [], changeDetection: ChangeDetectionStrategy.OnPush, styles: [STF],
  template: `
    <h2>My performance</h2><p class="sub">November 2026 · sample data</p>
    <div class="kpis"><div class="k"><span>Visits (month)</span><b>26</b></div><div class="k"><span>On-time</span><b>{{ me.onTime }}%</b></div><div class="k"><span>Customer rating</span><b>★ {{ me.rating }}</b></div><div class="k"><span>Lifetime visits</span><b>{{ me.visits }}</b></div></div>
    <div class="vc" style="cursor:default"><b>Verified specialist</b><p>Your identity was verified on {{ me.verifiedOn }}. Only verified staff receive home measurement assignments.</p></div>
    <div class="vc" style="cursor:default"><b>Your coverage</b><p>{{ me.areas.join(', ') }}</p></div>`,
})
export class StaffPerformanceComponent { me = STAFF.find((s) => s.id === "S-01")!; }
