import { Injectable, computed, inject, signal } from '@angular/core';
import { JOBS, PRODUCTION_STAGES, isoDay } from '../data/ops.data';
import { ProductionJob } from '../models/models';
import { ActivityService } from './activity.service';
import { InventoryService } from './inventory.service';

@Injectable({ providedIn: 'root' })
export class FactoryService {
  private inventory = inject(InventoryService);
  private activity = inject(ActivityService);

  readonly stages = PRODUCTION_STAGES;
  readonly jobs = signal<ProductionJob[]>(JOBS.map((j) => ({ ...j, qc: j.qc.map((q) => ({ ...q })), materials: j.materials.map((m) => ({ ...m })) })));
  readonly active = computed(() => this.jobs().filter((j) => j.stage < 9));
  readonly delayed = computed(() => this.jobs().filter((j) => j.stage < 9 && j.due < isoDay(0)));
  readonly byStage = computed(() => this.stages.map((s, i) => ({ stage: s, index: i, jobs: this.jobs().filter((j) => j.stage === i) })));

  get(id: string): ProductionJob | undefined {
    return this.jobs().find((j) => j.id === id);
  }
  isDelayed(j: ProductionJob): boolean {
    return j.stage < 9 && j.due < isoDay(0);
  }
  private patch(id: string, fn: (j: ProductionJob) => ProductionJob): void {
    this.jobs.update((l) => l.map((j) => (j.id === id ? fn(j) : j)));
  }

  /** Move a job one stage forward, enforcing the QC gate. */
  advance(id: string): { ok: boolean; reason?: string; note?: string } {
    const j = this.get(id);
    if (!j) return { ok: false, reason: 'Job not found.' };
    const next = j.stage + 1;
    if (next > 9) return { ok: false, reason: 'Already ready for delivery.' };
    if (j.stage === 7 && !j.qcApproved) return { ok: false, reason: 'Quality Check is not approved. Complete the QC checklist and approve before packaging.' };
    if (next === 9 && !j.qcApproved) return { ok: false, reason: 'An order cannot move to Ready for Delivery unless QC is approved.' };
    const used: string[] = [];
    if (next === 4 && !j.consumed) {
      j.materials.forEach((m) => {
        const n = this.inventory.consume(m, j.id);
        if (n) used.push(n);
      });
    }
    this.patch(id, (x) => ({ ...x, stage: next, consumed: x.consumed || next >= 4 }));
    this.activity.push(`${j.id} → ${this.stages[next]}`, j.tailor, 'factory');
    return { ok: true, note: used.length ? `Inventory updated: ${used.length} material line${used.length > 1 ? 's' : ''} deducted.` : undefined };
  }
  toggleQc(id: string, index: number): void {
    this.patch(id, (j) => ({ ...j, qcApproved: false, qc: j.qc.map((q, i) => (i === index ? { ...q, ok: !q.ok } : q)) }));
  }
  approveQc(id: string): { ok: boolean; reason?: string } {
    const j = this.get(id);
    if (!j) return { ok: false };
    if (j.qc.some((q) => !q.ok)) return { ok: false, reason: 'Every checklist item must pass before QC can be approved.' };
    this.patch(id, (x) => ({ ...x, qcApproved: true }));
    this.activity.push(`QC approved for ${id}`, 'Quality Control', 'factory');
    return { ok: true };
  }
  failQc(id: string): void {
    this.patch(id, (x) => ({ ...x, qcApproved: false, stage: 6, qc: x.qc.map((q) => ({ ...q, ok: false })) }));
    this.activity.push(`QC failed for ${id} — returned to Finishing`, 'Quality Control', 'factory');
  }
}
