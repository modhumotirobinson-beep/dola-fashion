import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DAILY_REVENUE, MONTHLY_REVENUE, SALES_BY_CATEGORY, STAFF } from '../../core/data/ops.data';
import { ActivityService } from '../../core/services/activity.service';
import { BookingService } from '../../core/services/booking.service';
import { FactoryService } from '../../core/services/factory.service';
import { InventoryService } from '../../core/services/inventory.service';
import { OrderService } from '../../core/services/order.service';
import { AgoPipe, fmtCompact } from '../../shared/pipes';
import { BarChartComponent, CHART_COLORS, DonutComponent, LineChartComponent } from '../../shared/charts/charts';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { ADM } from './admin.styles';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, AgoPipe, BadgeComponent, LineChartComponent, BarChartComponent, DonutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [ADM],
  template: `
    <div class="ph"><div><h1>Dashboard</h1><p>Business overview · {{ today }}</p></div><div class="row" style="gap:10px"><a routerLink="/admin/orders" class="btn btn--sm btn--outline">Orders</a><a routerLink="/admin/bookings" class="btn btn--sm">Bookings</a></div></div>
    <div class="grid4">
      @for (k of kpis(); track k.l) { <div class="kpi"><span>{{ k.l }}</span><b>{{ k.v }}</b><small [class]="k.t">{{ k.s }}</small></div> }
    </div>
    <div class="two">
      <div class="card"><h3>Daily revenue</h3><p class="sub">Last 30 days · all channels · sample data</p><app-line-chart [data]="daily" [w]="900" [h]="320" label="Daily revenue, last 30 days" /></div>
      <div class="card"><h3>Sales by category</h3><p class="sub">Year to date</p><app-donut [data]="cat" center="৳{{ catTotal }}" sub="total" [money]="true" label="Sales by category" /></div>
    </div>
    <div class="card" style="margin-top:16px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><div><h3>Monthly revenue — custom vs ready-made</h3><p class="sub">Stacked by order type</p></div><div class="legend"><span><i style="background:#252525"></i>Ready-made</span><span><i style="background:#d6be9c"></i>Custom</span></div></div>
      <app-bar-chart [data]="monthly" [w]="1100" [h]="300" [series]="['Ready-made', 'Custom']" [colors]="['#252525', '#d6be9c']" [stacked]="true" label="Monthly revenue by order type" /></div>
    <div class="three">
      <div class="card"><h3>Production status</h3><p class="sub">Jobs per stage</p><app-bar-chart [data]="prod()" [w]="380" [h]="260" [series]="['Jobs']" [colors]="['#b98787']" [money]="false" label="Production jobs by stage" /></div>
      <div class="card"><h3>Staff performance</h3><p class="sub">Completed visits · on-time %</p>
        <ul>@for (s of perf; track s.name) { <li style="padding:9px 0;border-bottom:1px solid var(--line);font-size:13px"><div style="display:flex;justify-content:space-between"><span>{{ s.name }}</span><b>{{ s.visits }} <small class="muted">· {{ s.onTime }}%</small></b></div><div class="bar" style="margin-top:6px"><i [style.width.%]="s.onTime"></i></div></li> }</ul></div>
      <div class="card"><h3>Recent activity</h3><p class="sub">Across all portals</p><ul class="feed">@for (a of feed(); track a.at) { <li><span>{{ a.text }}</span><small>{{ a.at | ago }}</small></li> }</ul></div>
    </div>
    <div class="card" style="margin-top:16px"><h3>Needs attention</h3><p class="sub">Items waiting on your team</p>
      <div class="tbl" style="border:0"><table class="table"><thead><tr><th>Item</th><th>Detail</th><th>Status</th><th></th></tr></thead><tbody>
        @for (a of attention(); track a.k) { <tr><td class="strong">{{ a.k }}</td><td>{{ a.d }}</td><td><app-badge [status]="a.s" /></td><td class="acts"><a [routerLink]="a.to" class="btn btn--sm btn--outline">Open</a></td></tr> }
      </tbody></table></div></div>
  `,
})
export class AdminDashboardComponent {
  private os = inject(OrderService); private bs = inject(BookingService); private fs = inject(FactoryService); private inv = inject(InventoryService); private act = inject(ActivityService);
  today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  daily = DAILY_REVENUE;
  monthly = MONTHLY_REVENUE.map((m) => ({ label: m.label, values: [m.ready, m.custom] }));
  cat = SALES_BY_CATEGORY.map((c, i) => ({ ...c, color: CHART_COLORS[i % CHART_COLORS.length] }));
  catTotal = fmtCompact(SALES_BY_CATEGORY.reduce((s, c) => s + c.value, 0));
  perf = STAFF.filter((s) => s.verified).map((s) => ({ name: s.name, visits: s.visits, onTime: s.onTime })).slice(0, 5);
  feed = computed(() => this.act.feed().slice(0, 6));
  prod = computed(() => this.fs.byStage().map((s) => ({ label: s.stage.split(' ')[0], values: [s.jobs.length] })));
  kpis = computed(() => {
    const o = this.os.orders(); const custom = o.filter((x) => x.type === 'Custom').length;
    const pend = this.bs.bookings().filter((b) => b.status === 'Requested' || b.status === 'Assigned').length;
    const pendDel = o.filter((x) => { const s = this.os.status(x); return s === 'Shipped' || s === 'Packaging' || s === 'Delivery'; }).length;
    return [
      { l: 'Total revenue', v: '৳' + fmtCompact(o.reduce((s, x) => s + x.total, 0) + 21400000), s: '+12.4% vs last month', t: 'up' },
      { l: 'Total orders', v: String(o.length + 1840), s: `${o.length} in this preview`, t: '' },
      { l: 'Custom orders', v: String(custom + 612), s: 'Made in our factory', t: '' },
      { l: 'Ready-made orders', v: String(o.length - custom + 1228), s: 'Online + outlet', t: '' },
      { l: 'Pending appointments', v: String(pend), s: 'Requested or awaiting acceptance', t: pend > 3 ? 'down' : '' },
      { l: 'Active production', v: String(this.fs.active().length), s: `${this.fs.delayed().length} delayed`, t: this.fs.delayed().length ? 'down' : '' },
      { l: 'Total customers', v: '1,286', s: '+38 this month', t: 'up' },
      { l: 'Pending deliveries', v: String(pendDel), s: 'Shipped or ready to ship', t: '' },
    ];
  });
  attention = computed(() => [
    ...this.bs.bookings().filter((b) => b.status === 'Requested').slice(0, 2).map((b) => ({ k: b.id, d: `${b.service} · ${b.area} · ${b.date}`, s: 'Requested', to: '/admin/staff' })),
    ...this.fs.delayed().slice(0, 2).map((j) => ({ k: j.id, d: `${j.title} is past its due date`, s: 'Delayed', to: '/admin/production' })),
    ...this.inv.low().slice(0, 2).map((i) => ({ k: i.id, d: `${i.name} — ${i.stock} ${i.unit} left (reorder at ${i.reorder})`, s: 'Low stock', to: '/admin/inventory' })),
  ]);
}
