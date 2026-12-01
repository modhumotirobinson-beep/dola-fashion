import { Injectable, inject, signal } from '@angular/core';
import { MEASUREMENTS } from '../data/ops.data';
import { MeasurementProfile } from '../models/models';
import { ActivityService } from './activity.service';
import { isoDay } from '../data/ops.data';

@Injectable({ providedIn: 'root' })
export class MeasureService {
  private activity = inject(ActivityService);
  readonly profiles = signal<MeasurementProfile[]>(MEASUREMENTS.map((m) => ({ ...m, history: [...m.history] })));

  get(id: string): MeasurementProfile | undefined {
    return this.profiles().find((p) => p.id === id);
  }
  customerApprove(id: string): void {
    this.profiles.update((l) => l.map((p) => (p.id === id ? { ...p, status: 'Pending admin approval' } : p)));
    this.activity.push(`Customer approved measurement ${id}`, 'Nusrat Jahan', 'admin');
  }
  adminApprove(id: string): void {
    this.profiles.update((l) => l.map((p) => (p.id === id ? { ...p, status: 'Approved' } : p)));
    this.activity.push(`Admin approved measurement ${id}`, 'Admin', 'customer');
  }
  /** A staff submission creates a new version (or a new profile) pending customer approval. */
  submit(values: Record<string, number>, unit: 'in' | 'cm', staff: string, fit: 'Slim' | 'Regular' | 'Loose', name: string, prefs: MeasurementProfile['preferences']): string {
    const existing = this.profiles().find((p) => p.name === name);
    if (existing) {
      const version = existing.history[0].version + 1;
      this.profiles.update((l) =>
        l.map((p) => (p.id === existing.id ? { ...p, values, unit, fit, staff, date: isoDay(0), preferences: prefs, status: 'Pending customer approval', history: [{ version, date: isoDay(0), by: staff, note: 'Re-measured during home visit.' }, ...p.history] } : p))
      );
      this.activity.push(`Measurement ${existing.id} v${version} submitted by ${staff}`, staff, 'customer');
      return existing.id;
    }
    const id = `M-${String(458 + this.profiles().length).padStart(5, '0')}`;
    this.profiles.update((l) => [...l, { id, name, date: isoDay(0), fit, unit, staff, status: 'Pending customer approval', values, preferences: prefs, history: [{ version: 1, date: isoDay(0), by: staff, note: 'Created during home visit.' }] }]);
    this.activity.push(`Measurement ${id} submitted by ${staff}`, staff, 'customer');
    return id;
  }
}
