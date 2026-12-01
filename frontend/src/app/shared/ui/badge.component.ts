import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const OK = ['delivered', 'completed', 'approved', 'active', 'paid', 'in stock', 'confirmed', 'ready for delivery', 'verified', 'live', 'sent', 'resolved', 'passed', 'accepted'];
const WARN = ['pending', 'processing', 'assigned', 'requested', 'low stock', 'on leave', 'partial', 'pending customer approval', 'pending admin approval', 'draft', 'scheduled', 'due', 'open', 'new', 'awaiting', 'pending verification', 'packaging', 'design approval'];
const INFO = ['shipped', 'in progress', 'measurement', 'production', 'measurement submitted', 'quality check', 'delivery', 'out for delivery', 'in transit', 'cutting', 'stitching', 'finishing', 'order confirmed'];
const BAD = ['cancelled', 'delayed', 'out of stock', 'failed', 'on hold', 'overdue', 'refunded', 'rejected', 'inactive', 'abandoned cart'];
const ROSE = ['rush', 'premium', 'vip', 'repeat'];
const GOLD = ['new customer', 'custom', 'custom order', 'seasonal'];

export function toneOf(s: string): string {
  const k = s.toLowerCase();
  if (OK.includes(k)) return 'ok';
  if (BAD.includes(k)) return 'bad';
  if (ROSE.includes(k)) return 'rose';
  if (GOLD.includes(k)) return 'gold';
  if (INFO.includes(k)) return 'info';
  if (WARN.includes(k)) return 'warn';
  return '';
}

@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="cls()">{{ text() }}</span>`,
})
export class BadgeComponent {
  status = input.required<string>();
  tone = input<string>('');
  plain = input(false);
  text = computed(() => this.status());
  cls = computed(() => {
    const t = this.tone() || toneOf(this.status());
    return 'badge' + (t ? ' badge--' + t : '') + (this.plain() ? ' badge--plain' : '');
  });
}
