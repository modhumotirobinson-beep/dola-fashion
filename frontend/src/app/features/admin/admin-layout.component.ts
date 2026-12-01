import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ActivityService } from '../../core/services/activity.service';
import { SessionService } from '../../core/services/session.service';
import { AgoPipe } from '../../shared/pipes';
import { IconComponent } from '../../shared/ui/icon.component';

const GROUPS = [
  { g: 'Overview', items: [['Dashboard', 'grid', ''], ['Reports & Analytics', 'chart', 'reports']] },
  { g: 'Customers & Service', items: [['Customers', 'users', 'customers'], ['Bookings', 'calendar', 'bookings'], ['Staff Assignment', 'user', 'staff'], ['Measurements', 'ruler', 'measurements']] },
  { g: 'Catalogue', items: [['Products', 'tag', 'products'], ['Categories', 'layers', 'categories'], ['Design Gallery', 'sparkle', 'designs'], ['Reviews', 'star', 'reviews']] },
  { g: 'Operations', items: [['Orders', 'bag', 'orders'], ['Production', 'scissors', 'production'], ['Inventory', 'box', 'inventory'], ['Suppliers', 'truck', 'suppliers'], ['Deliveries', 'truck', 'deliveries']] },
  { g: 'Business', items: [['Finance', 'wallet', 'finance'], ['Expenses', 'file', 'expenses'], ['Marketing', 'mail', 'marketing'], ['Website Content', 'edit', 'content']] },
  { g: 'Administration', items: [['Roles & Permissions', 'lock', 'roles'], ['System Settings', 'settings', 'settings']] },
];

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, IconComponent, AgoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell" [class.open]="menu()">
      <aside class="side">
        <a routerLink="/admin" class="brand"><span>DOLA</span><small>Admin</small></a>
        <nav>
          @for (g of groups; track g.g) {
            <p>{{ g.g }}</p>
            @for (i of g.items; track i[0]) { <a [routerLink]="'/admin' + (i[2] ? '/' + i[2] : '')" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: !i[2] }" (click)="menu.set(false)"><app-icon [name]="i[1]" [size]="17" />{{ i[0] }}</a> }
          }
        </nav>
        <a routerLink="/" class="back">← View storefront</a>
      </aside>
      @if (menu()) { <div class="scrim" (click)="menu.set(false)"></div> }
      <div class="col">
        <header class="bar">
          <button class="burger" type="button" (click)="menu.set(true)" aria-label="Open menu"><app-icon name="menu" /></button>
          <label class="search"><app-icon name="search" [size]="16" /><input placeholder="Search orders, customers, bookings…" (keyup.enter)="go($any($event.target).value)" /></label>
          <div class="right">
            <div class="bell"><button type="button" (click)="bell.set(!bell())" aria-label="Notifications"><app-icon name="bell" [size]="19" />@if (items().length) { <i>{{ items().length }}</i> }</button>
              @if (bell()) { <div class="pop"><h4>Activity</h4><ul>@for (a of items(); track a.at) { <li><span>{{ a.text }}</span><small>{{ a.at | ago }}</small></li> }</ul></div> }</div>
            <div class="me"><b>{{ u.name }}</b><small>{{ u.role }}</small></div>
            <a routerLink="/login" class="out" aria-label="Switch role"><app-icon name="logout" [size]="18" /></a>
          </div>
        </header>
        <main><div class="demo-banner">Design preview — all figures are sample data and nothing is saved to a server.</div><router-outlet /></main>
      </div>
    </div>`,
  styles: [`
    :host { display: block; min-height: 100vh; background: #f3efe8; }
    .shell { display: grid; grid-template-columns: 252px 1fr; min-height: 100vh; @media (max-width: 960px) { grid-template-columns: 1fr; } }
    .side { background: var(--charcoal); color: #d9d2c5; padding: 24px 14px; position: sticky; top: 0; height: 100vh; overflow-y: auto; display: flex; flex-direction: column; z-index: 40;
      .brand { padding: 0 10px 22px; display: flex; align-items: baseline; gap: 10px; span { font-family: var(--font-display); font-size: 1.5rem; letter-spacing: .4em; color: var(--ivory); } small { color: var(--champagne); font-size: 10px; letter-spacing: .24em; text-transform: uppercase; } }
      nav { flex: 1; } p { margin: 18px 10px 6px; font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #8d8577; }
      nav a { display: flex; align-items: center; gap: 12px; padding: 9px 10px; font-size: 13.5px; color: #cfc8ba; border-left: 2px solid transparent; app-icon { color: #8d8577; } &:hover { color: #fff; background: rgba(255,255,255,.05); } &.on { color: #fff; background: rgba(214,190,156,.12); border-color: var(--champagne); app-icon { color: var(--champagne); } } }
      .back { padding: 14px 10px 0; font-size: 12px; color: var(--champagne); }
      @media (max-width: 960px) { position: fixed; left: 0; width: 264px; transform: translateX(-100%); transition: transform var(--t-med); } }
    .open .side { transform: none; } .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 30; }
    .col { min-width: 0; } .bar { position: sticky; top: 0; z-index: 20; height: 64px; background: rgba(255,255,255,.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 16px; padding: 0 28px; @media (max-width: 960px) { padding: 0 16px; } }
    .burger { display: none; border: 0; background: transparent; @media (max-width: 960px) { display: grid; } }
    .search { display: flex; align-items: center; gap: 10px; background: var(--ivory); padding: 0 14px; height: 38px; width: min(420px, 100%); color: var(--ink-3); input { border: 0; background: transparent; outline: 0; flex: 1; font-size: 13.5px; } }
    .right { margin-left: auto; display: flex; align-items: center; gap: 18px; } .me { text-align: right; line-height: 1.25; b { display: block; font-size: 13px; font-weight: 500; } small { font-size: 11px; color: var(--ink-3); } @media (max-width: 700px) { display: none; } }
    .bell { position: relative; button { position: relative; border: 0; background: transparent; padding: 6px; i { position: absolute; top: 0; right: 0; background: var(--rose-deep); color: #fff; font-style: normal; font-size: 10px; min-width: 16px; height: 16px; border-radius: 8px; display: grid; place-items: center; } }
      .pop { position: absolute; right: -10px; top: 40px; width: 340px; max-height: 420px; overflow: auto; background: var(--white); border: 1px solid var(--line); box-shadow: var(--shadow-l); padding: 16px 18px; h4 { margin: 0 0 8px; font-size: 14px; font-family: var(--font-body); } li { display: grid; gap: 2px; padding: 10px 0; border-top: 1px solid var(--line); font-size: 12.5px; small { color: var(--ink-3); } } @media (max-width: 500px) { width: 290px; right: -60px; } } }
    .out { color: var(--ink-2); } main { padding: 24px 28px 64px; @media (max-width: 960px) { padding: 20px 16px 48px; } }
    .demo-banner { font-size: 12px; background: var(--champagne-soft); color: var(--ink-2); padding: 8px 14px; margin-bottom: 20px; }
  `],
})
export class AdminLayoutComponent {
  private router = inject(Router);
  u = inject(SessionService).admin;
  groups = GROUPS;
  menu = signal(false);
  bell = signal(false);
  private act = inject(ActivityService);
  items = computed(() => this.act.feed().filter((a) => a.audience === 'admin' || a.audience === 'factory').slice(0, 8));
  go(q: string): void { if (q.trim()) this.router.navigate(['/admin/orders'], { queryParams: { q } }); }
}
