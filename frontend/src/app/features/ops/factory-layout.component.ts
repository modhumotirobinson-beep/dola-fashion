import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FactoryService } from '../../core/services/factory.service';
import { InventoryService } from '../../core/services/inventory.service';
import { SessionService } from '../../core/services/session.service';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  selector: 'app-factory-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top"><div class="in"><div class="b"><span class="brand">DOLA</span><small>Factory</small></div>
      <nav><a routerLink="/factory" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Production board</a><a routerLink="/factory/inventory" routerLinkActive="on">Inventory</a></nav>
      <div class="r"><span class="chip" [class.bad]="fs.delayed().length">{{ fs.delayed().length }} delayed</span><span class="chip" [class.warn]="qc()">{{ qc() }} awaiting QC</span><span class="chip" [class.warn]="inv.low().length">{{ inv.low().length }} low stock</span><span class="who">{{ u.name }}</span><a routerLink="/login" aria-label="Switch role"><app-icon name="logout" [size]="19" /></a></div></div></header>
    <div class="demo">Design preview · sample data · stock is deducted from inventory when a job reaches Cutting</div>
    <main><router-outlet /></main>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background: #f3efe8; }
    .top { background: var(--charcoal); color: var(--ivory); .in { max-width: 1440px; margin: 0 auto; padding: 12px 28px; display: flex; gap: 28px; align-items: center; flex-wrap: wrap; @media (max-width: 700px) { padding: 12px 16px; gap: 12px; } } .brand { font-family: var(--font-display); letter-spacing: .4em; font-size: 1.3rem; } small { margin-left: 10px; color: var(--champagne); font-size: 10px; letter-spacing: .24em; text-transform: uppercase; }
      nav { display: flex; gap: 4px; a { padding: 8px 14px; font-size: 13px; color: #cfc8ba; border-bottom: 2px solid transparent; &.on { color: #fff; border-color: var(--champagne); } } } .r { margin-left: auto; display: flex; gap: 10px; align-items: center; font-size: 12.5px; flex-wrap: wrap; } .who { color: #cfc8ba; @media (max-width: 900px) { display: none; } } .chip { padding: 4px 10px; background: rgba(255,255,255,.08); font-size: 11.5px; &.bad { background: var(--bad); } &.warn { background: #8a6a2f; } } }
    .demo { text-align: center; font-size: 11.5px; padding: 6px; background: var(--champagne-soft); color: var(--ink-2); }
    main { max-width: 1440px; margin: 0 auto; padding: 24px 28px 64px; @media (max-width: 700px) { padding: 18px 16px 48px; } }
  `],
})
export class FactoryLayoutComponent {
  fs = inject(FactoryService); inv = inject(InventoryService); u = inject(SessionService).factory;
  qc = computed(() => this.fs.jobs().filter((j) => j.stage === 7 && !j.qcApproved).length);
}
