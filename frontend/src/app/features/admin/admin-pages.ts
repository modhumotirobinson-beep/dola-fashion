import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { GARMENT_TEMPLATES, MEASURE_GROUPS, STAFF, DAILY_REVENUE, MONTHLY_REVENUE, CUSTOMERS } from '../../core/data/ops.data';
import { ROLES } from '../../core/services/session.service';
import { BookingService } from '../../core/services/booking.service';
import { Booking, BookingStatus, Order } from '../../core/models/models';
import { MeasureService } from '../../core/services/measure.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../../shared/pipes';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { ModalComponent } from '../../shared/ui/modal.component';
import { ADM } from './admin.styles';
import { downloadCsv } from './module.component';

// ───────── Bookings & staff assignment ─────────
@Component({
  selector: 'app-admin-bookings', standalone: true, imports: [FormsModule, DatePipe, BdtPipe, BadgeComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `.staff { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; margin-bottom: 24px; } .sc { background: var(--white); border: 1px solid var(--line); padding: 16px 18px; b { font-weight: 500; } small { display: block; color: var(--ink-3); font-size: 12px; margin-top: 2px; } .r { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; } } .warn { color: var(--bad); font-size: 12px; margin-top: 4px; }`],
  template: `
    <div class="ph"><div><h1>{{ staffMode() ? 'Staff assignment' : 'Bookings' }}</h1><p>{{ staffMode() ? 'Only verified, active female staff can be assigned — and never to a slot they already hold.' : 'Home, outlet and saved-measurement appointments' }}</p></div></div>
    @if (staffMode()) {
      <div class="staff">@for (s of staff; track s.id) { <div class="sc"><div class="r"><b>{{ s.name }}</b><app-badge [status]="s.verified ? s.status : 'Pending verification'" /></div><small>{{ s.areas.join(', ') }}</small><small>{{ s.visits }} visits · {{ s.onTime }}% on time · ★ {{ s.rating }}</small><small>{{ s.verified ? 'Verified ' + (s.verifiedOn | date: 'MMM y') : 'Cannot receive home visits until verified' }}</small><small>Phone {{ s.phoneMasked }} (internal only)</small></div> }</div>
    }
    <div class="toolbar"><input class="input" placeholder="Search booking, customer, area…" [ngModel]="q()" (ngModelChange)="q.set($event)" /><select class="select" [ngModel]="st()" (ngModelChange)="st.set($event)"><option value="">All statuses</option>@for (s of statuses; track s) { <option>{{ s }}</option> }</select></div>
    <div class="tbl"><table class="table"><thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>When</th><th>Area</th><th>Specialist</th><th>Status</th><th class="num">Charge</th></tr></thead><tbody>
      @for (b of rows(); track b.id) { <tr><td class="strong">{{ b.id }}</td><td>{{ b.customerName }}<br><small class="muted">{{ b.phone }}</small></td><td>{{ b.service }}</td><td>{{ b.date | date: 'd MMM' }}<br><small class="muted">{{ b.slot }}</small></td><td>{{ b.area }}</td>
        <td style="min-width:210px">@if (b.service === 'Home Measurement') { <select class="select" style="height:36px" [ngModel]="b.staffId ?? ''" (ngModelChange)="assign(b, $event)" [disabled]="b.status === 'Completed' || b.status === 'Cancelled'"><option value="">Unassigned</option>@for (s of eligible(b); track s.id) { <option [value]="s.id">{{ s.name }}</option> }</select>@if (!eligible(b).length && !b.staffId) { <div class="warn">No verified staff free in {{ b.area }}</div> } } @else { <span class="muted">—</span> }</td>
        <td><app-badge [status]="b.status" /></td><td class="num">{{ b.charge | bdt }}</td></tr> }
    </tbody></table></div>`,
})
export class AdminBookingsComponent {
  private bs = inject(BookingService); private toast = inject(ToastService);
  staffMode = toSignal(inject(ActivatedRoute).data.pipe(map((d) => d['mode'] === 'staff')));
  staff = STAFF; q = signal(''); st = signal('');
  statuses: BookingStatus[] = ['Requested', 'Assigned', 'Accepted', 'Confirmed', 'In progress', 'Measurement submitted', 'Completed', 'Cancelled'];
  rows = computed(() => this.bs.bookings().filter((b) => (!this.st() || b.status === this.st()) && (!this.q() || JSON.stringify(b).toLowerCase().includes(this.q().toLowerCase()))).sort((a, b) => a.date.localeCompare(b.date)));
  /** current assignee stays visible; others only if verified, active, same area and free */
  eligible(b: Booking) {
    const free = this.bs.staffFor(b.area, b.date, b.slot, b.id);
    const cur = STAFF.find((s) => s.id === b.staffId);
    return cur && !free.some((f) => f.id === cur.id) ? [cur, ...free] : free;
  }
  assign(b: Booking, id: string): void {
    if (!id) return;
    const r = this.bs.assign(b.id, id);
    this.toast.show(r.ok ? 'Assigned — the specialist has been notified' : r.reason ?? 'Could not assign', r.ok ? 'ok' : 'bad', 5000);
  }
}

// ───────── Orders ─────────
@Component({
  selector: 'app-admin-orders', standalone: true, imports: [FormsModule, DatePipe, BdtPipe, BadgeComponent, ModalComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `.steps { display: flex; flex-wrap: wrap; gap: 4px; margin: 10px 0 16px; i { font-style: normal; font-size: 11px; padding: 4px 10px; background: var(--ivory-3); color: var(--ink-3); &.d { background: var(--champagne); color: var(--charcoal); } &.c { background: var(--charcoal); color: var(--ivory); } } }`],
  template: `
    <div class="ph"><div><h1>Orders</h1><p>Ready-made and custom orders use different workflows</p></div><button class="btn btn--sm btn--outline" type="button" (click)="csv()">Export Excel (CSV)</button></div>
    <div class="toolbar"><input class="input" placeholder="Search order, customer…" [ngModel]="q()" (ngModelChange)="q.set($event)" /><select class="select" [ngModel]="type()" (ngModelChange)="type.set($event)"><option value="">All types</option><option>Ready-made</option><option>Custom</option></select><select class="select" [ngModel]="ch()" (ngModelChange)="ch.set($event)"><option value="">All channels</option><option>Online</option><option>Outlet</option></select></div>
    <div class="tbl"><table class="table"><thead><tr><th>Order</th><th>Customer</th><th>Type</th><th>Placed</th><th class="num">Total</th><th class="num">Paid</th><th>Status</th><th></th></tr></thead><tbody>
      @for (o of rows(); track o.id) { <tr><td class="strong">{{ o.id }}</td><td>{{ o.customer }}</td><td><app-badge [status]="o.type" [plain]="true" /></td><td>{{ o.placedOn | date: 'd MMM' }}</td><td class="num">{{ o.total | bdt }}</td><td class="num">{{ o.paid | bdt }}</td><td><app-badge [status]="os.status(o)" /></td><td class="acts"><button class="btn btn--sm btn--outline" type="button" (click)="sel.set(o.id)">Manage</button></td></tr> }
    </tbody></table></div>
    @if (order(); as o) {
      <app-modal [open]="true" [title]="o.id + ' · ' + o.customer" (closed)="sel.set('')">
        <div style="display:flex;gap:8px"><app-badge [status]="o.type" [plain]="true" /><app-badge [status]="os.status(o)" /></div>
        <div class="steps">@for (s of os.flow(o); track s; let i = $index) { <i [class.d]="i < o.stepIndex" [class.c]="i === o.stepIndex">{{ s }}</i> }</div>
        @for (l of o.lines; track l.name) { <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px"><span>{{ l.name }} ×{{ l.qty }}</span><b>{{ l.price * l.qty | bdt }}</b></div> }
        <p class="muted small" style="margin:12px 0">Paid {{ o.paid | bdt }} of {{ o.total | bdt }} via {{ o.payment }} · {{ o.channel }} · {{ o.area }} · ETA {{ o.eta | date: 'd MMM' }}</p>
        <div class="row row--wrap" style="gap:10px">@if (o.stepIndex < os.flow(o).length - 1) { <button class="btn" type="button" (click)="advance(o)">Move to {{ os.flow(o)[o.stepIndex + 1] }}</button> } <button class="btn btn--outline" type="button" (click)="toast.show('Invoice PDF generation arrives with the backend', 'info')">Invoice</button></div>
      </app-modal>
    }`,
})
export class AdminOrdersComponent {
  os = inject(OrderService); toast = inject(ToastService);
  q = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('q') ?? ''); type = signal(''); ch = signal(''); sel = signal('');
  rows = computed(() => this.os.orders().filter((o) => (!this.type() || o.type === this.type()) && (!this.ch() || o.channel === this.ch()) && (!this.q() || (o.id + o.customer).toLowerCase().includes(this.q().toLowerCase()))));
  order = computed<Order | undefined>(() => this.os.orders().find((o) => o.id === this.sel()));
  advance(o: Order): void {
    if (o.type === 'Custom' && this.os.status(o) === 'Production') { this.toast.show('Custom orders leave Production only through the factory QC gate.', 'warn', 5000); return; }
    this.os.advance(o.id); this.toast.show('Order updated — customer notified (simulated)', 'ok');
  }
  csv(): void { downloadCsv('orders.csv', ['Order', 'Customer', 'Type', 'Placed', 'Total', 'Paid', 'Status'], this.rows().map((o) => [o.id, o.customer, o.type, o.placedOn, o.total, o.paid, this.os.status(o)])); }
}

// ───────── Measurements (admin) ─────────
@Component({
  selector: 'app-admin-measurements', standalone: true, imports: [DatePipe, BadgeComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `.tabs { display: flex; border-bottom: 1px solid var(--line); margin-bottom: 16px; button { padding: 12px 20px; border: 0; background: transparent; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); border-bottom: 2px solid transparent; margin-bottom: -1px; &.on { color: var(--ink); border-color: var(--charcoal); } } } .tg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; @media (max-width: 900px) { grid-template-columns: 1fr; } } .tg .card label { display: block; padding: 6px 0; }`],
  template: `
    <div class="ph"><div><h1>Measurements</h1><p>Staff submit → customer approves → admin verifies. Each update creates a new version.</p></div></div>
    <div class="tabs"><button type="button" [class.on]="!tpl()" (click)="tpl.set(false)">Submissions</button><button type="button" [class.on]="tpl()" (click)="tpl.set(true)">Garment templates</button></div>
    @if (!tpl()) {
      <div class="tbl"><table class="table"><thead><tr><th>ID</th><th>Profile</th><th>Fit</th><th>Version</th><th>Measured</th><th>Staff</th><th>Status</th><th></th></tr></thead><tbody>
        @for (m of ms.profiles(); track m.id) { <tr><td class="strong">{{ m.id }}</td><td>{{ m.name }}</td><td>{{ m.fit }}</td><td>v{{ m.history[0].version }}</td><td>{{ m.date | date: 'd MMM y' }}</td><td>{{ m.staff }}</td><td><app-badge [status]="m.status" /></td>
          <td class="acts">@if (m.status === 'Pending admin approval') { <button class="btn btn--sm" type="button" (click)="approve(m.id)">Approve</button> } @else if (m.status === 'Pending customer approval') { <span class="muted small">Waiting for customer</span> }</td></tr> }
      </tbody></table></div>
      <p class="muted small" style="margin-top:12px">Customer-identifying details are masked here; full values are visible only to the customer, the assigned staff member and production.</p>
    } @else {
      <div class="tg">@for (t of templates; track t.id) { <div class="card"><h3>{{ t.name }}</h3><p class="sub">Measurement groups shown on the staff form</p>@for (g of groups; track g.id) { <label class="check"><input type="checkbox" [checked]="has(t.id, g.id)" (change)="toggle(t.id, g.id)" /><span>{{ g.title }} <small class="muted">({{ g.fields.length }} fields)</small></span></label> }</div> }</div>
      <p class="muted small" style="margin-top:12px">Templates are configurable: the staff measurement form builds itself from the groups ticked here.</p>
    }`,
})
export class AdminMeasurementsComponent {
  ms = inject(MeasureService); private toast = inject(ToastService);
  tpl = signal(false); groups = MEASURE_GROUPS;
  templates = GARMENT_TEMPLATES.map((t) => ({ ...t, groups: [...t.groups] }));
  has = (t: string, g: string) => this.templates.find((x) => x.id === t)!.groups.includes(g);
  toggle(t: string, g: string): void { const x = this.templates.find((y) => y.id === t)!; x.groups = x.groups.includes(g) ? x.groups.filter((i) => i !== g) : [...x.groups, g]; this.toast.show('Template updated (demo)', 'ok'); }
  approve(id: string): void { this.ms.adminApprove(id); this.toast.show('Measurement approved — ready for production', 'ok'); }
}

// ───────── Roles & permissions ─────────
const MODS = ['Dashboard', 'Customers', 'Bookings', 'Measurements', 'Products', 'Orders', 'Production', 'Inventory', 'Finance', 'Marketing', 'Reports', 'Settings'];
const ACTIONS = ['View', 'Create', 'Edit', 'Delete', 'Export'];
@Component({
  selector: 'app-admin-roles', standalone: true, imports: [FormsModule], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `.wrap { display: grid; grid-template-columns: 260px 1fr; gap: 16px; @media (max-width: 900px) { grid-template-columns: 1fr; } } .rl button { width: 100%; text-align: left; display: flex; justify-content: space-between; padding: 12px 16px; border: 0; border-bottom: 1px solid var(--line); background: var(--white); font-size: 13.5px; &.on { background: var(--charcoal); color: var(--ivory); } small { opacity: .6; } } .mx { width: 100%; border-collapse: collapse; th, td { padding: 9px 12px; text-align: center; border-bottom: 1px solid var(--line); font-size: 13px; } th:first-child, td:first-child { text-align: left; } th { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); font-weight: 500; } input { accent-color: var(--charcoal); width: 16px; height: 16px; } }`],
  template: `
    <div class="ph"><div><h1>Roles &amp; permissions</h1><p>12 roles with configurable permissions. In production every API call is checked server-side.</p></div><button class="btn btn--sm" type="button" (click)="save()">Save changes</button></div>
    <div class="wrap"><div class="card rl" style="padding:0">@for (r of roles; track r.id) { <button type="button" [class.on]="sel() === r.id" (click)="sel.set(r.id)">{{ r.name }}<small>{{ r.users }} user{{ r.users === 1 ? '' : 's' }}</small></button> }</div>
      <div class="card"><h3>{{ current().name }}</h3><p class="sub">{{ sel() === 'super-admin' ? 'Super Admin always has full access and cannot be restricted.' : 'Tick what this role may do in each module.' }}</p>
        <div style="overflow:auto"><table class="mx"><thead><tr><th>Module</th>@for (a of actions; track a) { <th>{{ a }}</th> }</tr></thead><tbody>
          @for (m of mods; track m) { <tr><td>{{ m }}</td>@for (a of actions; track a) { <td><input type="checkbox" [checked]="get(m, a)" [disabled]="sel() === 'super-admin'" (change)="set(m, a, $any($event.target).checked)" [attr.aria-label]="m + ' ' + a" /></td> }</tr> }
        </tbody></table></div></div></div>`,
})
export class AdminRolesComponent {
  private toast = inject(ToastService);
  roles = ROLES; mods = MODS; actions = ACTIONS; sel = signal('super-admin');
  private perms = signal<Record<string, boolean>>(this.seed());
  current = computed(() => this.roles.find((r) => r.id === this.sel())!);
  private seed(): Record<string, boolean> {
    const base: Record<string, string[]> = { 'super-admin': MODS, 'ops-manager': MODS.filter((m) => m !== 'Settings'), 'store-manager': ['Dashboard', 'Customers', 'Products', 'Orders', 'Inventory', 'Reports'], 'prod-manager': ['Dashboard', 'Measurements', 'Production', 'Inventory', 'Orders'], accountant: ['Dashboard', 'Finance', 'Reports', 'Orders'], marketing: ['Dashboard', 'Marketing', 'Customers', 'Products', 'Reports'], support: ['Customers', 'Bookings', 'Orders'], 'measure-staff': ['Bookings', 'Measurements'], tailor: ['Production'], qc: ['Production'], delivery: ['Orders'], customer: [] };
    const out: Record<string, boolean> = {};
    for (const [r, ms] of Object.entries(base)) for (const m of ms) ACTIONS.forEach((a) => { out[`${r}|${m}|${a}`] = r === 'super-admin' || a === 'View' || (['ops-manager', 'prod-manager', 'store-manager'].includes(r) && a !== 'Delete'); });
    return out;
  }
  get(m: string, a: string): boolean { return this.sel() === 'super-admin' || !!this.perms()[`${this.sel()}|${m}|${a}`]; }
  set(m: string, a: string, v: boolean): void { this.perms.update((p) => ({ ...p, [`${this.sel()}|${m}|${a}`]: v })); }
  save(): void { this.toast.show('Permissions saved (demo — stored in memory only)', 'ok'); }
}

// ───────── Reports ─────────
@Component({
  selector: 'app-admin-reports', standalone: true, imports: [FormsModule], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM],
  template: `
    <div class="ph"><div><h1>Reports &amp; analytics</h1><p>Choose a report, then export to Excel (CSV) or save as PDF through your browser’s print dialog.</p></div>
      <div class="row" style="gap:10px"><button class="btn btn--sm btn--outline" type="button" (click)="csv()">Export Excel (CSV)</button><button class="btn btn--sm" type="button" (click)="print()">Save as PDF</button></div></div>
    <div class="toolbar"><select class="select" style="max-width:340px" [ngModel]="rep()" (ngModelChange)="rep.set($event)">@for (r of reports; track r.id) { <option [value]="r.id">{{ r.name }}</option> }</select></div>
    <div class="grid4" style="margin-bottom:16px">@for (k of current().kpis; track k.l) { <div class="kpi"><span>{{ k.l }}</span><b>{{ k.v }}</b></div> }</div>
    <div class="tbl"><table class="table"><thead><tr>@for (h of current().head; track h; let i = $index) { <th [class.num]="i > 0">{{ h }}</th> }</tr></thead><tbody>
      @for (r of current().rows; track $index) { <tr>@for (c of r; track $index; let i = $index) { <td [class.num]="i > 0" [class.strong]="i === 0">{{ c }}</td> }</tr> }
    </tbody></table></div>
    <p class="muted small" style="margin-top:12px">Sample data. Revenue, collected payments, outstanding balances, refunds and profit are reported separately.</p>`,
})
export class AdminReportsComponent {
  private os = inject(OrderService); private toast = inject(ToastService);
  rep = signal('daily');
  private f = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN');
  reports = [{ id: 'daily', name: 'Daily sales' }, { id: 'monthly', name: 'Monthly sales (custom vs ready-made)' }, { id: 'profit', name: 'Product & custom-order profit' }, { id: 'outstanding', name: 'Outstanding payments' }, { id: 'channel', name: 'Outlet vs online sales' }, { id: 'customers', name: 'Customer value' }];
  current = computed<{ head: string[]; rows: Array<Array<string | number>>; kpis: Array<{ l: string; v: string }> }>(() => {
    const f = this.f;
    switch (this.rep()) {
      case 'monthly': return { head: ['Month', 'Ready-made', 'Custom', 'Total'], rows: MONTHLY_REVENUE.map((m) => [m.label, f(m.ready), f(m.custom), f(m.ready + m.custom)]), kpis: [{ l: 'Year total', v: f(MONTHLY_REVENUE.reduce((s, m) => s + m.ready + m.custom, 0)) }, { l: 'Custom share', v: Math.round((MONTHLY_REVENUE.reduce((s, m) => s + m.custom, 0) / MONTHLY_REVENUE.reduce((s, m) => s + m.ready + m.custom, 0)) * 100) + '%' }] };
      case 'profit': { const rows = [['Three piece', 4820000, 0.38], ['Kurti', 2960000, 0.41], ['Dresses', 2310000, 0.36], ['Premium', 3640000, 0.44], ['Custom-made', 6180000, 0.33]]; return { head: ['Line', 'Revenue', 'Cost', 'Gross profit', 'Margin'], rows: rows.map((r) => [r[0], f(r[1] as number), f((r[1] as number) * (1 - (r[2] as number))), f((r[1] as number) * (r[2] as number)), Math.round((r[2] as number) * 100) + '%']), kpis: [{ l: 'Gross profit', v: f(rows.reduce((s, r) => s + (r[1] as number) * (r[2] as number), 0)) }, { l: 'Best margin', v: 'Premium 44%' }] }; }
      case 'outstanding': { const o = this.os.orders().filter((x) => x.total > x.paid); return { head: ['Order', 'Customer', 'Total', 'Paid', 'Due'], rows: o.map((x) => [x.id, x.customer, f(x.total), f(x.paid), f(x.total - x.paid)]), kpis: [{ l: 'Outstanding', v: f(o.reduce((s, x) => s + x.total - x.paid, 0)) }, { l: 'Orders with balance', v: String(o.length) }] }; }
      case 'channel': { const online = this.os.orders().filter((x) => x.channel === 'Online'); const out = this.os.orders().filter((x) => x.channel === 'Outlet'); const t = (l: typeof online) => l.reduce((s, x) => s + x.total, 0); return { head: ['Channel', 'Orders', 'Revenue'], rows: [['Online', online.length, f(t(online))], ['Outlet (Jamuna Future Park)', out.length, f(t(out))]], kpis: [{ l: 'Online revenue', v: f(t(online)) }, { l: 'Outlet revenue', v: f(t(out)) }] }; }
      case 'customers': return { head: ['Customer', 'Segment', 'Orders', 'Lifetime spend'], rows: [...CUSTOMERS].sort((a, b) => b.spend - a.spend).map((c) => [c.name, c.segment, c.orders, f(c.spend)]), kpis: [{ l: 'Top customer', v: [...CUSTOMERS].sort((a, b) => b.spend - a.spend)[0].name }, { l: 'Listed spend', v: f(CUSTOMERS.reduce((s, c) => s + c.spend, 0)) }] };
      default: return { head: ['Day', 'Revenue'], rows: DAILY_REVENUE.map((d) => [`Day ${d.label}`, f(d.value)]), kpis: [{ l: '30-day revenue', v: f(DAILY_REVENUE.reduce((s, d) => s + d.value, 0)) }, { l: 'Daily average', v: f(DAILY_REVENUE.reduce((s, d) => s + d.value, 0) / 30) }] };
    }
  });
  csv(): void { downloadCsv(this.rep() + '-report.csv', this.current().head, this.current().rows); }
  print(): void { window.print(); this.toast.show('Choose “Save as PDF” in the print dialog.', 'info'); }
}

// ───────── Settings ─────────
@Component({
  selector: 'app-admin-settings', standalone: true, imports: [FormsModule], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM, `.int li { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 13.5px; small { color: var(--ink-3); display: block; } }`],
  template: `
    <div class="ph"><div><h1>System settings</h1><p>Business details, charges and integration status</p></div><button class="btn btn--sm" type="button" (click)="toast.show('Settings saved (demo)', 'ok')">Save</button></div>
    <div class="two" style="margin-top:0"><div class="card"><h3>Business</h3><p class="sub">Shown on invoices and the storefront</p><div class="form-grid">
      <div class="field"><label for="a">Brand name</label><input id="a" name="a" class="input" [(ngModel)]="s.name" /></div><div class="field"><label for="b">Currency</label><input id="b" name="b" class="input" value="BDT (৳)" disabled /></div>
      <div class="field full"><label for="c">Outlet address</label><input id="c" name="c" class="input" [(ngModel)]="s.addr" /></div>
      <div class="field"><label for="d">Home measurement charge (৳)</label><input id="d" name="d" type="number" class="input" [(ngModel)]="s.service" /></div><div class="field"><label for="e">Free delivery above (৳)</label><input id="e" name="e" type="number" class="input" [(ngModel)]="s.free" /></div>
      <div class="field"><label for="f">Standard delivery (৳)</label><input id="f" name="f" type="number" class="input" [(ngModel)]="s.delivery" /></div><div class="field"><label for="g">Advance on custom orders (%)</label><input id="g" name="g" type="number" class="input" [(ngModel)]="s.adv" /></div></div></div>
      <div class="card"><h3>Integrations</h3><p class="sub">None are connected in this design preview</p><ul class="int">@for (i of integrations; track i[0]) { <li><div>{{ i[0] }}<small>{{ i[1] }}</small></div><span class="badge badge--plain">Not connected</span></li> }</ul></div></div>`,
})
export class AdminSettingsComponent {
  toast = inject(ToastService);
  s = { name: 'DOLA FASHION', addr: 'Level 3, Jamuna Future Park, Kuril, Dhaka 1229', service: 500, free: 5000, delivery: 80, adv: 50 };
  integrations = [['bKash', 'Server-side payment creation & verification'], ['Nagad', 'Server-side payment creation & verification'], ['Card gateway', 'Tokenised card payments'], ['SMS provider', 'Appointment & order notifications'], ['Email service', 'Transactional email'], ['WhatsApp Business', 'Customer messaging'], ['Meta Pixel & Conversions API', 'Ad measurement'], ['Google Analytics 4', 'Web analytics'], ['Private file storage', 'Measurement sheets & reference images'], ['Automated backups', 'Database backups']];
}
