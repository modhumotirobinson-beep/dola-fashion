import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Presentation helper: jump between the five experiences. Removed in the production build of the full implementation. */
@Component({
  selector: 'app-demo-switcher',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dock">
      @if (open()) {
        <div class="panel" role="menu">
          <p class="h">Design preview — switch experience</p>
          @for (l of links; track l.to) {
            <a [routerLink]="l.to" role="menuitem" (click)="open.set(false)"><b>{{ l.label }}</b><span>{{ l.sub }}</span></a>
          }
          <p class="n">Demo data only. No live payments, SMS, email or WhatsApp in this preview.</p>
        </div>
      }
      <button type="button" class="fab" (click)="open.set(!open())" [attr.aria-expanded]="open()"><i></i>Preview</button>
    </div>
  `,
  styles: [`
    .dock { position: fixed; left: 16px; bottom: 16px; z-index: 400; @media (max-width: 700px) { bottom: 84px; left: 10px; } }
    .fab { display: inline-flex; align-items: center; gap: 9px; height: 40px; padding: 0 16px; background: var(--charcoal); color: var(--ivory); border: 1px solid #4a4540; font-size: 10.5px; letter-spacing: .2em; text-transform: uppercase; box-shadow: var(--shadow-m); }
    .fab i { width: 7px; height: 7px; border-radius: 50%; background: var(--champagne); }
    .fab:hover { background: #3a3733; }
    .panel { position: absolute; bottom: 52px; left: 0; width: 290px; background: var(--white); border: 1px solid var(--line); box-shadow: var(--shadow-l); padding: 8px; animation: rise var(--t-fast) var(--ease); }
    .h { margin: 0; padding: 12px 12px 8px; font-size: 10.5px; letter-spacing: .18em; text-transform: uppercase; color: var(--champagne-deep); }
    a { display: grid; padding: 10px 12px; } a:hover { background: var(--ivory); }
    a b { font-weight: 500; font-size: 14px; } a span { font-size: 12px; color: var(--ink-3); }
    .n { margin: 4px 0 0; padding: 10px 12px; border-top: 1px solid var(--line); font-size: 11.5px; color: var(--ink-3); line-height: 1.5; }
  `],
})
export class DemoSwitcherComponent {
  open = signal(false);
  links = [
    { to: '/', label: 'Public website', sub: 'Home, shop, booking wizard, gallery' },
    { to: '/account', label: 'Customer account', sub: 'Measurements, orders, tracking' },
    { to: '/admin', label: 'Admin dashboard', sub: '21 business modules' },
    { to: '/staff', label: 'Female staff portal', sub: 'Mobile-first visit workflow' },
    { to: '/factory', label: 'Factory production', sub: 'Production board & QC gate' },
    { to: '/photo-guide', label: 'Photo guide', sub: 'Where real dress photos go' },
  ];
}
