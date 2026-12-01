import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { DESIGNS } from '../../core/data/catalog.data';
import { AREAS, STAFF } from '../../core/data/ops.data';
import { BookingService } from '../../core/services/booking.service';
import { FactoryService } from '../../core/services/factory.service';
import { MeasureService } from '../../core/services/measure.service';
import { OrderService } from '../../core/services/order.service';
import { SessionService } from '../../core/services/session.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../../shared/pipes';
import { ArtComponent } from '../../shared/ui/art.component';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { ModalComponent } from '../../shared/ui/modal.component';
import { ACC } from './account.styles';

const COMMON = [RouterLink, DatePipe, BdtPipe, ArtComponent, BadgeComponent] as const;

// ───────── Overview ─────────
@Component({
  selector: 'app-acc-overview', standalone: true, imports: [...COMMON], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `
    <div class="cards">
      <div class="kpi"><span>Active orders</span><b>{{ active().length }}</b></div>
      <div class="kpi"><span>Upcoming visits</span><b>{{ upcoming().length }}</b></div>
      <div class="kpi"><span>Saved profiles</span><b>{{ ms.profiles().length }}</b></div>
      <div class="kpi"><span>Awaiting your approval</span><b>{{ pending().length }}</b></div>
    </div>
    @if (pending().length) {
      <div class="panel box" style="margin-bottom:24px;border-color:var(--champagne-deep)"><h4>Please review your measurements</h4><p class="muted" style="margin:6px 0 16px">{{ pending()[0].staff }} submitted “{{ pending()[0].name }}” on {{ pending()[0].date | date: 'd MMM' }}. Orders can’t go into production until you approve.</p><a class="btn" [routerLink]="['/account/measurements', pending()[0].id]">Review &amp; approve</a></div>
    }
    <div class="panel box"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Latest orders</h3><a routerLink="/account/orders" class="link">All orders</a></div>
      <div class="list">@for (o of recent(); track o.id) { <a class="row-item" [routerLink]="['/account/tracking', o.id]"><app-art [spec]="o.lines[0].art" ratio="3 / 4" /><div><h4>{{ o.lines[0].name }}</h4><p>{{ o.id }} · {{ o.type }} · {{ o.placedOn | date: 'd MMM y' }}</p></div><div class="r"><b>{{ o.total | bdt }}</b><app-badge [status]="os.status(o)" /></div></a> }</div></div>
  `,
})
export class AccOverviewComponent {
  os = inject(OrderService); ms = inject(MeasureService); private bs = inject(BookingService);
  recent = computed(() => this.os.mine().slice(0, 3));
  active = computed(() => this.os.mine().filter((o) => o.stepIndex < this.os.flow(o).length - 1));
  upcoming = computed(() => this.bs.myBookings().filter((b) => b.status !== 'Cancelled' && b.status !== 'Completed'));
  pending = computed(() => this.ms.profiles().filter((p) => p.status === 'Pending customer approval'));
}

// ───────── Profile ─────────
@Component({
  selector: 'app-acc-profile', standalone: true, imports: [FormsModule], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `
    <h2>My profile</h2><p class="sub">Your contact details. Your phone number is only shared with staff assigned to your appointment.</p>
    <form class="panel box" (ngSubmit)="save()"><div class="form-grid">
      <div class="field"><label for="n">Full name</label><input id="n" name="n" class="input" [(ngModel)]="f.name" /></div>
      <div class="field"><label for="e">Email</label><input id="e" name="e" class="input" type="email" [(ngModel)]="f.email" /></div>
      <div class="field"><label for="p">Mobile</label><input id="p" name="p" class="input" [(ngModel)]="f.phone" /></div>
      <div class="field"><label for="b">Date of birth <span class="muted small">(optional)</span></label><input id="b" name="b" class="input" type="date" [(ngModel)]="f.dob" /></div>
      <label class="check full"><input type="checkbox" name="c1" [(ngModel)]="f.sms" /><span>Send order and appointment updates by SMS</span></label>
      <label class="check full"><input type="checkbox" name="c2" [(ngModel)]="f.mail" /><span>Send me new collections and offers by email</span></label>
    </div><button class="btn" type="submit" style="margin-top:20px">Save changes</button></form>
    <div class="panel box" style="margin-top:24px"><h4>Security</h4><p class="muted small">Password and sign-in are managed by the account service in the full build (JWT with refresh tokens).</p></div>
  `,
})
export class AccProfileComponent {
  private toast = inject(ToastService); private u = inject(SessionService).customer;
  f = { name: this.u.name, email: this.u.email, phone: '01712 345 408', dob: '', sms: true, mail: false };
  save(): void { this.toast.show('Profile saved (demo — stored in this browser only)', 'ok'); }
}

// ───────── Addresses ─────────
interface Addr { id: number; label: string; line: string; area: string; zone: string; def: boolean; }
@Component({
  selector: 'app-acc-addresses', standalone: true, imports: [FormsModule], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC, `.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; @media (max-width: 700px) { grid-template-columns: 1fr; } } .a { padding: 24px; background: var(--white); border: 1px solid var(--line); p { margin: 4px 0 14px; color: var(--ink-2); font-size: 14px; } } .a.d { border-color: var(--charcoal); }`],
  template: `
    <h2>My addresses</h2><p class="sub">Used for home measurement visits and deliveries.</p>
    <div class="grid">
      @for (a of list(); track a.id) { <div class="a" [class.d]="a.def"><div style="display:flex;justify-content:space-between"><b>{{ a.label }}</b>@if (a.def) { <span class="badge badge--gold badge--plain">Default</span> }</div><p>{{ a.line }}, {{ a.area }}</p><div class="tbl-actions">@if (!a.def) { <button class="btn btn--sm btn--outline" type="button" (click)="def(a.id)">Make default</button> }<button class="btn btn--sm btn--ghost" type="button" (click)="del(a.id)">Remove</button></div></div> }
      <button class="a add" type="button" (click)="open.set(!open())" style="text-align:left;border-style:dashed;cursor:pointer"><b>+ Add new address</b></button>
    </div>
    @if (open()) {
      <form class="panel box" style="margin-top:24px" (ngSubmit)="add()"><div class="form-grid">
        <div class="field"><label for="l">Label</label><input id="l" name="l" class="input" placeholder="Home, Office…" [(ngModel)]="n.label" /></div>
        <div class="field"><label for="ar">Area</label><select id="ar" name="ar" class="select" [(ngModel)]="n.area"><option value="">Select</option>@for (a of areas; track a) { <option>{{ a }}</option> }</select></div>
        <div class="field full"><label for="ln">Address</label><textarea id="ln" name="ln" class="textarea" rows="2" [(ngModel)]="n.line"></textarea></div>
      </div><button class="btn" type="submit" style="margin-top:16px">Save address</button></form>
    }
  `,
})
export class AccAddressesComponent {
  private toast = inject(ToastService); areas = AREAS; open = signal(false);
  list = signal<Addr[]>([{ id: 1, label: 'Home', line: 'House 12, Road 41, Block F', area: 'Gulshan', zone: 'Z-DHK-N', def: true }, { id: 2, label: 'Office', line: 'Level 6, Banani Tower, Kemal Ataturk Ave', area: 'Banani', zone: 'Z-DHK-N', def: false }]);
  n = { label: '', area: '', line: '' };
  def(id: number): void { this.list.update((l) => l.map((a) => ({ ...a, def: a.id === id }))); }
  del(id: number): void { this.list.update((l) => { const r = l.filter((a) => a.id !== id); if (r.length && !r.some((a) => a.def)) r[0] = { ...r[0], def: true }; return r; }); }
  add(): void {
    if (!this.n.label || !this.n.area || this.n.line.trim().length < 8) { this.toast.show('Please fill label, area and a full address.', 'warn'); return; }
    this.list.update((l) => [...l, { id: Date.now(), ...this.n, zone: 'Z-DHK', def: !l.length }]); this.n = { label: '', area: '', line: '' }; this.open.set(false); this.toast.show('Address added', 'ok');
  }
}

// ───────── Appointments ─────────
@Component({
  selector: 'app-acc-appointments', standalone: true, imports: [RouterLink, DatePipe, BdtPipe, BadgeComponent, ModalComponent], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px"><div><h2>My appointments</h2><p class="sub">Home, outlet and saved-measurement bookings.</p></div><a routerLink="/book" class="btn">New booking</a></div>
    <div class="panel box"><div class="list">
      @for (b of items(); track b.id) {
        <div class="row-item" style="grid-template-columns:1fr auto"><div><h4>{{ b.service }} · {{ b.id }}</h4><p>{{ b.date | date: 'EEE, d MMM y' }} · {{ b.slot }} · {{ b.category }}</p>@if (b.staffId) { <p>Specialist: {{ staffName(b.staffId) }} (verified)</p> }</div>
          <div class="r"><app-badge [status]="b.status" /><b class="small">{{ b.charge | bdt }}</b>@if (cancellable(b.status)) { <button class="btn btn--sm btn--outline" type="button" (click)="ask.set(b.id)">Cancel</button> }</div></div>
      } @empty { <p class="muted" style="padding:20px 0">No appointments yet. <a routerLink="/book" class="link">Book your first measurement</a>.</p> }
    </div></div>
    @if (ask()) { <app-modal [open]="true" title="Cancel this appointment?" (closed)="ask.set('')"><p>The slot will be released for other customers. You can book again any time.</p><div class="row" style="gap:12px;margin-top:20px"><button class="btn" type="button" (click)="cancel()">Yes, cancel</button><button class="btn btn--outline" type="button" (click)="ask.set('')">Keep it</button></div></app-modal> }
  `,
})
export class AccAppointmentsComponent {
  private bs = inject(BookingService); private toast = inject(ToastService);
  items = this.bs.myBookings; ask = signal('');
  staffName = (id: string) => STAFF.find((x) => x.id === id)?.name ?? '';
  cancellable = (s: string) => ['Requested', 'Assigned', 'Accepted', 'Confirmed'].includes(s);
  cancel(): void { this.bs.cancel(this.ask()); this.ask.set(''); this.toast.show('Appointment cancelled', 'ok'); }
}

// ───────── Orders ─────────
@Component({
  selector: 'app-acc-orders', standalone: true, imports: [...COMMON], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `
    <h2>My orders</h2><p class="sub">Ready-made and custom orders.</p>
    <div class="panel box"><div class="list">
      @for (o of os.mine(); track o.id) { <a class="row-item" [routerLink]="['/account/tracking', o.id]"><app-art [spec]="o.lines[0].art" ratio="3 / 4" /><div><h4>{{ o.lines[0].name }}{{ o.lines.length > 1 ? ' +' + (o.lines.length - 1) : '' }}</h4><p>{{ o.id }} · <app-badge [status]="o.type" [plain]="true" /> · {{ o.placedOn | date: 'd MMM y' }}</p></div><div class="r"><b>{{ o.total | bdt }}</b><app-badge [status]="os.status(o)" /></div></a> }
    </div></div>`,
})
export class AccOrdersComponent { os = inject(OrderService); }

// ───────── Tracking ─────────
@Component({
  selector: 'app-acc-tracking', standalone: true, imports: [...COMMON], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `
    <h2>Order tracking</h2>
    @if (order(); as o) {
      <p class="sub">{{ o.id }} · placed {{ o.placedOn | date: 'd MMM y' }} · <app-badge [status]="o.type" [plain]="true" /></p>
      <div class="panel box">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px"><div><span class="muted small">Current status</span><h3 style="margin:2px 0 0">{{ os.status(o) }}</h3></div><div style="text-align:right"><span class="muted small">Estimated delivery</span><h3 style="margin:2px 0 0">{{ o.eta | date: 'EEE, d MMM' }}</h3></div></div>
        <ol class="steps">@for (s of os.flow(o); track s; let i = $index) { <li [class.done]="i < o.stepIndex" [class.cur]="i === o.stepIndex">{{ s }}</li> }</ol>
        @if (o.type === 'Custom' && job(); as j) { <div class="demo-note" style="background:var(--champagne-soft);padding:14px 16px">In our factory: <b>{{ j.stage < 9 ? fs.stages[j.stage] : 'Ready for Delivery' }}</b> — {{ j.title }}. Your garment can’t be released until it passes our 7-point quality check.</div> }
        <p class="small muted" style="margin-top:20px">{{ o.type === 'Custom' ? 'Custom orders follow the measurement → design approval → production → quality-check workflow.' : 'Ready-made orders follow the shorter pending → shipped → delivered workflow.' }}</p>
      </div>
      <div class="panel box" style="margin-top:20px"><h4>Items</h4>@for (l of o.lines; track l.name) { <div class="row-item"><app-art [spec]="l.art" ratio="3 / 4" /><div><h4>{{ l.name }}</h4><p>{{ l.size ? 'Size ' + l.size + ' · ' : '' }}Qty {{ l.qty }}{{ l.designId ? ' · ' + l.designId : '' }}</p></div><b>{{ l.price * l.qty | bdt }}</b></div> }
        <div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:14px"><span>Paid {{ o.paid | bdt }} of {{ o.total | bdt }} via {{ o.payment }}</span><b>{{ o.total - o.paid | bdt }} due</b></div></div>
    } @else {
      <p class="sub">Choose an order to follow its progress.</p>
      <div class="panel box"><div class="list">@for (o of os.mine(); track o.id) { <a class="row-item" [routerLink]="['/account/tracking', o.id]"><app-art [spec]="o.lines[0].art" ratio="3 / 4" /><div><h4>{{ o.lines[0].name }}</h4><p>{{ o.id }} · {{ o.type }}</p></div><div class="r"><app-badge [status]="os.status(o)" /></div></a> }</div></div>
    }`,
})
export class AccTrackingComponent {
  os = inject(OrderService); fs = inject(FactoryService);
  private id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((m) => m.get('id'))));
  order = computed(() => this.os.orders().find((o) => o.id === this.id()));
  job = computed(() => this.fs.jobs().find((j) => j.orderId === this.id()));
}

// ───────── Designs ─────────
@Component({
  selector: 'app-acc-designs', standalone: true, imports: [RouterLink, ArtComponent, BdtPipe], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ACC, `.g { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); } } .d .id { font-size: 10px; letter-spacing: .2em; color: var(--champagne-deep); display: block; margin-top: 10px; } .d b { font-weight: 500; font-size: 14px; display: block; } .d small { color: var(--ink-3); }`],
  template: `<h2>My designs</h2><p class="sub">Designs from your custom orders and bookings.</p><div class="g">@for (d of mine; track d.id) { <a class="d" [routerLink]="['/book']" [queryParams]="{ design: d.id }"><app-art [spec]="d.art" ratio="3 / 4" /><span class="id">{{ d.id }}</span><b>{{ d.name }}</b><small>Order again · from {{ d.priceFrom | bdt }}</small></a> }</div>`,
})
export class AccDesignsComponent { mine = [DESIGNS[0], DESIGNS[4], DESIGNS[9], DESIGNS[12]]; }

// ───────── Payments ─────────
@Component({
  selector: 'app-acc-payments', standalone: true, imports: [DatePipe, BdtPipe, BadgeComponent], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `<h2>Payment history</h2><p class="sub">Payments and service charges. Simulated in this preview.</p>
    <div class="panel"><div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Reference</th><th>Method</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>
      @for (p of rows(); track p.ref) { <tr><td>{{ p.date | date: 'd MMM y' }}</td><td class="strong">{{ p.ref }}</td><td>{{ p.method }}</td><td class="num">{{ p.amount | bdt }}</td><td><app-badge [status]="p.status" /></td></tr> }
    </tbody></table></div></div>`,
})
export class AccPaymentsComponent {
  private os = inject(OrderService); private bs = inject(BookingService);
  rows = computed(() => [
    ...this.os.mine().filter((o) => o.paid > 0).map((o) => ({ date: o.placedOn, ref: o.id, method: o.payment, amount: o.paid, status: o.paid >= o.total ? 'Paid' : 'Partial' })),
    ...this.bs.myBookings().filter((b) => b.charge > 0).map((b) => ({ date: b.createdAt, ref: b.id, method: b.payment, amount: b.charge, status: b.paid ? 'Paid' : 'Pending' })),
  ].sort((a, b) => b.date.localeCompare(a.date)));
}

// ───────── Returns ─────────
@Component({
  selector: 'app-acc-returns', standalone: true, imports: [FormsModule, DatePipe, BadgeComponent], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `<h2>Return, exchange &amp; alteration</h2><p class="sub">Requests are reviewed by our team within one working day. Custom garments include one free alteration within 7 days of delivery.</p>
    <form class="panel box" (ngSubmit)="submit()"><div class="form-grid">
      <div class="field"><label for="o">Order</label><select id="o" name="o" class="select" [(ngModel)]="f.order"><option value="">Select a delivered order</option>@for (o of delivered(); track o.id) { <option [value]="o.id">{{ o.id }} — {{ o.lines[0].name }}</option> }</select></div>
      <div class="field"><label for="t">Request type</label><select id="t" name="t" class="select" [(ngModel)]="f.type"><option>Return</option><option>Exchange</option><option>Alteration</option></select></div>
      <div class="field full"><label for="r">What went wrong?</label><textarea id="r" name="r" class="textarea" rows="3" [(ngModel)]="f.reason"></textarea></div>
    </div><button class="btn" type="submit" style="margin-top:16px">Submit request</button></form>
    @if (reqs().length) { <div class="panel box" style="margin-top:24px"><h4>Your requests</h4><div class="list">@for (r of reqs(); track r.id) { <div class="row-item" style="grid-template-columns:1fr auto"><div><h4>{{ r.type }} · {{ r.order }}</h4><p>{{ r.reason }}</p></div><div class="r"><app-badge [status]="'Requested'" /><small class="muted">{{ r.date | date: 'd MMM' }}</small></div></div> }</div></div> }`,
})
export class AccReturnsComponent {
  private os = inject(OrderService); private toast = inject(ToastService);
  delivered = computed(() => this.os.mine().filter((o) => this.os.status(o) === 'Delivered'));
  f = { order: '', type: 'Alteration', reason: '' };
  reqs = signal<Array<{ id: number; order: string; type: string; reason: string; date: string }>>([]);
  submit(): void {
    if (!this.f.order || this.f.reason.trim().length < 8) { this.toast.show('Choose an order and describe the issue.', 'warn'); return; }
    this.reqs.update((l) => [{ id: Date.now(), ...this.f, date: new Date().toISOString().slice(0, 10) }, ...l]); this.f = { order: '', type: 'Alteration', reason: '' }; this.toast.show('Request submitted (demo)', 'ok');
  }
}

// ───────── Support ─────────
@Component({
  selector: 'app-acc-support', standalone: true, imports: [FormsModule, RouterLink], changeDetection: ChangeDetectionStrategy.OnPush, styles: [ACC],
  template: `<h2>Support</h2><p class="sub">We reply within one working day. For quick answers see the <a routerLink="/faq" class="link">FAQ</a>.</p>
    @if (sent()) { <div class="panel box"><h4>Ticket DF-T-{{ n }} created</h4><p class="muted">In production this reaches our support team and you’d be notified by SMS/email.</p></div> } @else {
    <form class="panel box" (ngSubmit)="send()"><div class="form-grid"><div class="field"><label for="s">Subject</label><input id="s" name="s" class="input" [(ngModel)]="subject" /></div><div class="field full"><label for="m">Message</label><textarea id="m" name="m" class="textarea" rows="5" [(ngModel)]="msg"></textarea></div></div><button class="btn" type="submit" style="margin-top:16px">Send</button></form> }`,
})
export class AccSupportComponent {
  private toast = inject(ToastService); subject = ''; msg = ''; sent = signal(false); n = 1000 + Math.floor(Math.random() * 900);
  send(): void { if (this.subject.trim().length < 3 || this.msg.trim().length < 10) { this.toast.show('Please add a subject and message.', 'warn'); return; } this.sent.set(true); }
}
