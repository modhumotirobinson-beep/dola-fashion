import { Injectable, computed, inject, signal } from '@angular/core';
import { SEED_BOOKINGS, SLOTS, STAFF, isoDay } from '../data/ops.data';
import { Booking, BookingStatus } from '../models/models';
import { ActivityService } from './activity.service';
import { SessionService } from './session.service';
import { store } from './storage';

export type ServiceType = 'Home Measurement' | 'Existing Measurement' | 'Outlet Measurement' | '';

export interface BookingDraft {
  service: ServiceType;
  category: string;
  designMode: 'browse' | 'upload' | 'custom' | '';
  designId: string;
  profileId: string;
  referenceName: string;
  customNote: string;
  fabricId: string;
  color: string;
  neckline: string;
  sleeve: string;
  length: string;
  instructions: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  area: string;
  date: string;
  slot: string;
  payment: 'bkash' | 'nagad' | 'card' | 'pay-at-visit';
  consent: boolean;
}

const EMPTY: BookingDraft = {
  service: '', category: '', designMode: '', designId: '', profileId: '', referenceName: '', customNote: '',
  fabricId: '', color: '', neckline: 'Round', sleeve: 'Three-quarter', length: 'Knee length', instructions: '',
  name: '', phone: '', email: '', address: '', area: '', date: '', slot: '', payment: 'bkash', consent: false,
};

export const SERVICE_CHARGE: Record<string, number> = { 'Home Measurement': 500, 'Existing Measurement': 0, 'Outlet Measurement': 0 };
const ACTIVE: BookingStatus[] = ['Requested', 'Assigned', 'Accepted', 'Confirmed', 'In progress', 'Measurement submitted', 'Completed'];

@Injectable({ providedIn: 'root' })
export class BookingService {
  private session = inject(SessionService);
  private activity = inject(ActivityService);

  readonly draft = signal<BookingDraft>({ ...EMPTY });
  readonly bookings = signal<Booking[]>([...(store.get<Booking[]>('bookings.mine', [])), ...SEED_BOOKINGS]);
  private mine = new Set<string>(store.get<Booking[]>('bookings.mine', []).map((b) => b.id));

  readonly charge = computed(() => SERVICE_CHARGE[this.draft().service] ?? 0);
  readonly myBookings = computed(() =>
    this.bookings()
      .filter((b) => this.mine.has(b.id) || b.customerName === this.session.customer.name)
      .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot))
  );

  patch(p: Partial<BookingDraft>): void {
    this.draft.update((d) => ({ ...d, ...p }));
  }
  reset(): void {
    this.draft.set({ ...EMPTY });
  }

  /** Verified, active, same-area staff who are free for the date+slot (no double booking). */
  staffFor(area: string, date: string, slot: string, ignoreBookingId?: string) {
    return STAFF.filter(
      (s) =>
        s.verified &&
        s.status === 'Active' &&
        (!area || s.areas.includes(area)) &&
        !this.bookings().some((b) => b.id !== ignoreBookingId && b.staffId === s.id && b.date === date && b.slot === slot && ACTIVE.includes(b.status))
    );
  }
  slotMap(area: string, date: string): Array<{ slot: string; free: number }> {
    return SLOTS.map((slot) => ({ slot, free: this.staffFor(area, date, slot).length }));
  }
  isStaffFree(staffId: string, date: string, slot: string, ignoreBookingId?: string): boolean {
    return !this.bookings().some((b) => b.id !== ignoreBookingId && b.staffId === staffId && b.date === date && b.slot === slot && ACTIVE.includes(b.status));
  }

  private newId(): string {
    const stamp = isoDay(0).replace(/-/g, '');
    let id = '';
    do {
      id = `DF-BK-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    } while (this.bookings().some((b) => b.id === id));
    return id;
  }

  /** Server-side equivalent: re-check availability inside a transaction, then insert. */
  create(): { ok: true; booking: Booking } | { ok: false; reason: string } {
    const d = this.draft();
    const needsVisit = d.service === 'Home Measurement';
    let staffId: string | null = null;
    if (needsVisit) {
      const free = this.staffFor(d.area, d.date, d.slot);
      if (!free.length) return { ok: false, reason: 'That slot has just been taken. Please choose another time.' };
      // lightest-loaded first
      const load = (id: string) => this.bookings().filter((b) => b.staffId === id && b.date === d.date).length;
      staffId = [...free].sort((a, b) => load(a.id) - load(b.id))[0].id;
    }
    const b: Booking = {
      id: this.newId(),
      customerName: d.name || this.session.customer.name,
      customerId: this.session.customer.id,
      phone: d.phone, email: d.email, address: d.address, area: d.area,
      service: d.service, category: d.category, designId: d.designId || undefined,
      designMode: d.designMode === 'browse' ? 'Existing design' : d.designMode === 'upload' ? 'Reference image' : 'Custom request',
      fabric: d.fabricId, color: d.color, neckline: d.neckline, sleeve: d.sleeve, length: d.length, instructions: d.instructions,
      date: d.date, slot: d.slot, staffId, status: needsVisit ? 'Assigned' : 'Confirmed',
      charge: this.charge(), payment: this.charge() ? d.payment : '—', paid: this.charge() > 0 && d.payment !== 'pay-at-visit', createdAt: isoDay(0),
    };
    this.bookings.update((l) => [b, ...l]);
    this.mine.add(b.id);
    this.persist();
    this.activity.push(`New booking ${b.id} · ${b.service} · ${b.area || 'Outlet'}`, b.customerName, 'admin');
    if (staffId) this.activity.push(`New assignment ${b.id} — ${b.area}, ${b.date} ${b.slot}`, 'System', 'staff');
    return { ok: true, booking: b };
  }

  assign(bookingId: string, staffId: string): { ok: boolean; reason?: string } {
    const b = this.bookings().find((x) => x.id === bookingId);
    const s = STAFF.find((x) => x.id === staffId);
    if (!b || !s) return { ok: false, reason: 'Booking or staff not found.' };
    if (!s.verified) return { ok: false, reason: `${s.name} is not verified. Only verified female staff can be assigned to home visits.` };
    if (s.status !== 'Active') return { ok: false, reason: `${s.name} is ${s.status.toLowerCase()}.` };
    if (!this.isStaffFree(staffId, b.date, b.slot, bookingId)) return { ok: false, reason: `${s.name} already has a visit at ${b.slot} on ${b.date}.` };
    this.bookings.update((l) => l.map((x) => (x.id === bookingId ? { ...x, staffId, status: x.status === 'Requested' ? 'Assigned' : x.status } : x)));
    this.persist();
    this.activity.push(`${bookingId} assigned to ${s.name}`, 'Admin', 'staff');
    return { ok: true };
  }

  setStatus(id: string, status: BookingStatus): void {
    this.bookings.update((l) => l.map((b) => (b.id === id ? { ...b, status } : b)));
    this.persist();
    const b = this.bookings().find((x) => x.id === id);
    if (b) this.activity.push(`${id} → ${status}`, STAFF.find((s) => s.id === b.staffId)?.name ?? 'Admin', status === 'Measurement submitted' ? 'customer' : 'admin');
  }
  cancel(id: string): void {
    this.setStatus(id, 'Cancelled');
  }

  private persist(): void {
    store.set('bookings.mine', this.bookings().filter((b) => this.mine.has(b.id)));
  }
}
