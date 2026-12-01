import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/ui/icon.component';
import { INFO_STYLES } from './info.styles';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero"><div class="container"><span class="eyebrow">Sign in</span><h1>Choose a preview account</h1><p class="lead">Real sign-in (JWT with refresh tokens and role-based access) arrives in the full build. For this design preview, pick a role to explore its workspace.</p></div></section>
    <div class="container body"><div class="roles">
      @for (r of roles; track r.t) { <a [routerLink]="r.to" class="role"><app-icon [name]="r.icon" [size]="26" /><div><h3>{{ r.t }}</h3><p>{{ r.d }}</p><small>{{ r.who }}</small></div><app-icon name="arrow" [size]="18" /></a> }
    </div><p class="demo-note" style="margin-top:32px">Demo only: no passwords are collected and no data leaves your browser.</p></div>`,
  styles: [INFO_STYLES, `.roles { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; @media (max-width: 800px) { grid-template-columns: 1fr; } } .role { display: grid; grid-template-columns: 32px 1fr 20px; gap: 22px; align-items: center; padding: 28px; background: var(--white); border: 1px solid var(--line); transition: all var(--t-fast); h3 { margin: 0 0 4px; } p { margin: 0 0 8px; font-size: 14px; color: var(--ink-2); } small { color: var(--champagne-deep); font-size: 11px; letter-spacing: .14em; text-transform: uppercase; } &:hover { border-color: var(--charcoal); box-shadow: var(--shadow-m); } > app-icon:first-child { color: var(--champagne-deep); } }`],
})
export class LoginComponent {
  roles = [
    { t: 'Customer', d: 'Orders, saved measurements, appointments and order tracking.', who: 'Nusrat Jahan', to: '/account', icon: 'user' },
    { t: 'Admin', d: 'Run the whole business: orders, production, inventory, finance.', who: 'Ayesha Siddiqua · Super Admin', to: '/admin', icon: 'chart' },
    { t: 'Measurement staff', d: 'Mobile-first portal for home visits and measurement forms.', who: 'Rima Akter · Verified', to: '/staff', icon: 'ruler' },
    { t: 'Factory', d: 'Production board, QC checklist and material consumption.', who: 'Md. Harun-or-Rashid', to: '/factory', icon: 'scissors' },
  ];
}
