import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  tone: 'ok' | 'info' | 'warn' | 'bad';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private n = 0;

  show(message: string, tone: Toast['tone'] = 'ok', ms = 3400): void {
    const id = ++this.n;
    this.toasts.update((t) => [...t, { id, message, tone }]);
    setTimeout(() => this.dismiss(id), ms);
  }
  dismiss(id: number): void {
    this.toasts.update((t) => t.filter((x) => x.id !== id));
  }
}
