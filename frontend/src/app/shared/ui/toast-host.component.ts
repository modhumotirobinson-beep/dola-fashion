import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="host" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.tone" (click)="toast.dismiss(t.id)">{{ t.message }}</div>
      }
    </div>
  `,
  styles: [
    `
      .host { position: fixed; z-index: 500; left: 50%; bottom: 28px; transform: translateX(-50%); display: grid; gap: 10px; width: min(520px, calc(100vw - 32px)); pointer-events: none; }
      .toast { pointer-events: auto; padding: 14px 20px; background: var(--charcoal); color: var(--ivory); font-size: 13.5px; border-left: 3px solid var(--champagne); box-shadow: var(--shadow-l); animation: rise var(--t-med) var(--ease); cursor: pointer; }
      .toast.warn { border-color: #d9a441; }
      .toast.bad { border-color: #d27a74; }
      .toast.info { border-color: #8fa4b8; }
    `,
  ],
})
export class ToastHostComponent {
  toast = inject(ToastService);
}
