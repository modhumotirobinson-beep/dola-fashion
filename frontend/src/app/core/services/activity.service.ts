import { Injectable, signal } from '@angular/core';

export interface ActivityItem {
  at: number;
  text: string;
  actor: string;
  audience: 'admin' | 'staff' | 'customer' | 'factory';
}

/** Cross-portal activity feed — drives notifications and the admin "recent activity" panel. */
@Injectable({ providedIn: 'root' })
export class ActivityService {
  readonly feed = signal<ActivityItem[]>([
    { at: Date.now() - 1000 * 60 * 14, text: 'Booking DF-BK request received from Lamia Chowdhury (Badda)', actor: 'System', audience: 'admin' },
    { at: Date.now() - 1000 * 60 * 52, text: 'QC approved for PR-5005 (Custom kurti ×2)', actor: 'Shapla Rani', audience: 'factory' },
    { at: Date.now() - 1000 * 60 * 95, text: 'Measurement M-00457 submitted — awaiting customer approval', actor: 'Mitu Begum', audience: 'customer' },
  ]);
  push(text: string, actor: string, audience: ActivityItem['audience']): void {
    this.feed.update((f) => [{ at: Date.now(), text, actor, audience }, ...f].slice(0, 40));
  }
}
