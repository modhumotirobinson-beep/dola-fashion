import { Injectable, computed, inject, signal } from '@angular/core';
import { CUSTOM_FLOW, ORDERS, READY_FLOW } from '../data/ops.data';
import { Order } from '../models/models';
import { ActivityService } from './activity.service';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private session = inject(SessionService);
  private activity = inject(ActivityService);
  readonly orders = signal<Order[]>(ORDERS.map((o) => ({ ...o })));
  readonly mine = computed(() => this.orders().filter((o) => o.customer === this.session.customer.name));

  flow(o: Order): string[] {
    return o.type === 'Custom' ? CUSTOM_FLOW : READY_FLOW;
  }
  status(o: Order): string {
    return this.flow(o)[o.stepIndex];
  }
  advance(id: string): void {
    this.orders.update((l) =>
      l.map((o) => (o.id === id && o.stepIndex < this.flow(o).length - 1 ? { ...o, stepIndex: o.stepIndex + 1 } : o))
    );
    const o = this.orders().find((x) => x.id === id);
    if (o) this.activity.push(`${id} → ${this.status(o)}`, 'Admin', 'customer');
  }
  place(lines: Order['lines'], payment: string, area: string): Order {
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const o: Order = {
      id: `DF-O-${24150 + this.orders().length}`, type: 'Ready-made', customer: this.session.customer.name,
      placedOn: new Date().toISOString().slice(0, 10), lines, total, paid: payment.startsWith('Cash') ? 0 : total, payment, stepIndex: 0,
      eta: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10), channel: 'Online', area,
    };
    this.orders.update((l) => [o, ...l]);
    this.activity.push(`New order ${o.id} · ৳${total.toLocaleString('en-IN')}`, o.customer, 'admin');
    return o;
  }
}
