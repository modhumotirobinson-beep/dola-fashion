import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SessionService } from '../../core/services/session.service';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  selector: 'app-account-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="top"><div class="container"><span class="eyebrow">My account</span><h1>Welcome, {{ u.name.split(' ')[0] }}</h1><p class="muted">{{ u.id }} · {{ u.tier }} · Member since {{ u.since }}</p></div></section>
    <div class="container shell">
      <nav class="side" aria-label="Account">
        @for (n of nav; track n.to) { <a [routerLink]="n.to" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: n.exact ?? false }"><app-icon [name]="n.icon" [size]="18" /><span>{{ n.t }}</span></a> }
        <a routerLink="/login" class="out"><app-icon name="logout" [size]="18" /><span>Switch preview role</span></a>
      </nav>
      <main class="main"><router-outlet /></main>
    </div>
  `,
  styles: [`
    :host { display: block; padding-bottom: 96px; }
    .top { padding: 40px 0 28px; background: var(--white); border-bottom: 1px solid var(--line); h1 { margin: 6px 0 4px; font-size: clamp(1.9rem, 3.4vw, 2.6rem); } p { margin: 0; font-size: 14px; } }
    .shell { display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 48px; padding-top: 40px; align-items: start; @media (max-width: 900px) { grid-template-columns: 1fr; gap: 24px; } }
    .side { position: sticky; top: calc(var(--header-h) + 20px); display: grid; gap: 2px;
      a { display: flex; gap: 14px; align-items: center; padding: 12px 14px; font-size: 14px; color: var(--ink-2); border-left: 2px solid transparent; app-icon { color: var(--ink-3); } &:hover { background: var(--ivory-2); color: var(--ink); } &.on { border-color: var(--charcoal); background: var(--white); color: var(--ink); font-weight: 500; app-icon { color: var(--champagne-deep); } } &.out { margin-top: 14px; border-top: 1px solid var(--line); border-radius: 0; font-size: 13px; } }
      @media (max-width: 900px) { position: static; display: flex; overflow-x: auto; gap: 0; margin-inline: -20px; padding-inline: 20px; border-bottom: 1px solid var(--line); a { flex: none; border-left: 0; border-bottom: 2px solid transparent; padding: 12px 14px; white-space: nowrap; app-icon { display: none; } &.on { border-bottom-color: var(--charcoal); background: transparent; } &.out { display: none; } } } }
    .main { min-width: 0; }
  `],
})
export class AccountLayoutComponent {
  u = inject(SessionService).customer;
  nav = [
    { to: '/account', t: 'Overview', icon: 'grid', exact: true }, { to: '/account/profile', t: 'My Profile', icon: 'user' }, { to: '/account/addresses', t: 'My Addresses', icon: 'pin' },
    { to: '/account/measurements', t: 'My Measurements', icon: 'ruler' }, { to: '/account/appointments', t: 'My Appointments', icon: 'calendar' }, { to: '/account/orders', t: 'My Orders', icon: 'bag' },
    { to: '/account/tracking', t: 'Order Tracking', icon: 'truck' }, { to: '/account/designs', t: 'My Designs', icon: 'scissors' }, { to: '/account/wishlist', t: 'Wishlist', icon: 'heart' },
    { to: '/account/payments', t: 'Payment History', icon: 'wallet' }, { to: '/account/returns', t: 'Return & Exchange', icon: 'swap' }, { to: '/account/support', t: 'Support', icon: 'mail' },
  ];
}
