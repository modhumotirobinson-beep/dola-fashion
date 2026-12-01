import { ChangeDetectionStrategy, Component, HostListener, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div class="overlay" (click)="closed.emit()">
        <div class="dialog" [class.wide]="size() === 'wide'" [class.narrow]="size() === 'narrow'" role="dialog" aria-modal="true" [attr.aria-label]="title()" (click)="$event.stopPropagation()">
          <header>
            <h3>{{ title() }}</h3>
            <button class="x" type="button" (click)="closed.emit()" aria-label="Close"><app-icon name="close" [size]="20" /></button>
          </header>
          <div class="body"><ng-content /></div>
          <footer><ng-content select="[modal-footer]" /></footer>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .overlay { position: fixed; inset: 0; z-index: 300; background: rgba(37, 37, 37, 0.5); display: grid; place-items: center; padding: 20px; animation: fade var(--t-med) var(--ease); backdrop-filter: blur(2px); }
      .dialog { width: min(640px, 100%); max-height: min(88vh, 900px); display: flex; flex-direction: column; background: var(--white); border-radius: var(--radius); box-shadow: var(--shadow-l); animation: rise var(--t-med) var(--ease); }
      .dialog.wide { width: min(980px, 100%); }
      .dialog.narrow { width: min(460px, 100%); }
      header { display: flex; align-items: center; justify-content: space-between; padding: 22px 28px; border-bottom: 1px solid var(--line); }
      header h3 { margin: 0; font-size: 1.35rem; }
      .x { border: 0; background: transparent; padding: 6px; border-radius: 50%; display: grid; place-items: center; }
      .x:hover { background: var(--ivory-2); }
      .body { padding: 28px; overflow: auto; }
      footer:empty { display: none; }
      footer { padding: 18px 28px; border-top: 1px solid var(--line); display: flex; justify-content: flex-end; gap: 12px; background: var(--ivory); }
    `,
  ],
})
export class ModalComponent {
  open = input(false);
  title = input('');
  size = input<'narrow' | 'normal' | 'wide'>('normal');
  closed = output<void>();
  @HostListener('document:keydown.escape') onEsc(): void {
    if (this.open()) this.closed.emit();
  }
}
