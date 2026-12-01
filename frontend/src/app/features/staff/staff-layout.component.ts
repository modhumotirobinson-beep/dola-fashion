import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ActivityService } from '../../core/services/activity.service';
import { SessionService } from '../../core/services/session.service';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  selector: 'app-staff-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top"><div class="in"><div><span class="brand">DOLA</span><small>Staff</small></div><div class="r"><span class="who">{{ u.name }}</span><span class="v"><app-icon name="shield" [size]="14" /> Verified</span><a routerLink="/login" aria-label="Switch role"><app-icon name="logout" [size]="20" /></a></div></div></header>
    <div class="demo">Design preview · sample data</div>
    <main><router-outlet /></main>
    <nav class="tabs" aria-label="Staff">
      @for (n of nav; track n.to) { <a [routerLink]="n.to" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: n.exact }"><app-icon [name]="n.icon" [size]="22" /><span>{{ n.t }}</span>@if (n.to === '/staff' && alerts() > 0) { <i>{{ alerts() }}</i> }</a> }
    </nav>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background: var(--ivory); padding-bottom: 84px; }
    .top { background: var(--charcoal); color: var(--ivory); position: sticky; top: 0; z-index: 20; .in { max-width: 760px; margin: 0 auto; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; } .brand { font-family: var(--font-display); letter-spacing: .4em; font-size: 1.3rem; } small { margin-left: 10px; color: var(--champagne); font-size: 10px; letter-spacing: .24em; text-transform: uppercase; } .r { display: flex; gap: 12px; align-items: center; font-size: 12.5px; } .v { color: var(--champagne); display: inline-flex; gap: 4px; align-items: center; @media (max-width: 420px) { display: none; } } .who { @media (max-width: 420px) { display: none; } } }
    .demo { text-align: center; font-size: 11.5px; padding: 6px; background: var(--champagne-soft); color: var(--ink-2); }
    main { max-width: 760px; margin: 0 auto; padding: 22px 18px; }
    .tabs { position: fixed; bottom: 0; left: 0; right: 0; background: var(--white); border-top: 1px solid var(--line); display: grid; grid-template-columns: repeat(4, 1fr); z-index: 30; padding-bottom: env(safe-area-inset-bottom);
      a { display: grid; justify-items: center; gap: 3px; padding: 10px 4px 9px; font-size: 11px; color: var(--ink-3); position: relative; &.on { color: var(--ink); app-icon { color: var(--champagne-deep); } &::before { content: ''; position: absolute; top: 0; left: 30%; right: 30%; height: 2px; background: var(--charcoal); } } i { position: absolute; top: 6px; right: calc(50% - 22px); background: var(--rose-deep); color: #fff; font-style: normal; font-size: 10px; min-width: 16px; height: 16px; border-radius: 8px; display: grid; place-items: center; } } }
  `],
})
export class StaffLayoutComponent {
  u = inject(SessionService).staff;
  private act = inject(ActivityService);
  alerts = computed(() => this.act.feed().filter((a) => a.audience === 'staff').length);
  nav = [{ to: '/staff', t: 'Today', icon: 'calendar', exact: true }, { to: '/staff/schedule', t: 'Visits', icon: 'users', exact: false }, { to: '/staff/attendance', t: 'Attendance', icon: 'clock', exact: false }, { to: '/staff/performance', t: 'Me', icon: 'chart', exact: false }];
}
