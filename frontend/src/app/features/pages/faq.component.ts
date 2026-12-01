import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FAQS } from '../../core/data/catalog.data';
import { IconComponent } from '../../shared/ui/icon.component';
import { INFO_STYLES } from './info.styles';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero"><div class="container"><span class="eyebrow">FAQ</span><h1>Frequently asked questions</h1><p class="lead">Can’t find your answer? <a routerLink="/contact" class="link">Contact us</a>.</p></div></section>
    <div class="container body"><div class="acc">
      @for (f of faqs; track f.q; let i = $index) { <div class="item" [class.open]="open() === i"><button type="button" (click)="open.set(open() === i ? -1 : i)" [attr.aria-expanded]="open() === i"><span>{{ f.q }}</span><app-icon name="chevron-down" [size]="18" /></button>@if (open() === i) { <p>{{ f.a }}</p> }</div> }
    </div></div>`,
  styles: [INFO_STYLES, `.acc { max-width: 820px; margin-inline: auto; } .item { border-top: 1px solid var(--line); &:last-child { border-bottom: 1px solid var(--line); } button { width: 100%; display: flex; justify-content: space-between; gap: 24px; align-items: center; padding: 24px 0; border: 0; background: transparent; text-align: left; font-family: var(--font-display); font-size: 1.25rem; } &.open app-icon { transform: rotate(180deg); } p { margin: 0 0 24px; color: var(--ink-2); max-width: 64ch; } }`],
})
export class FaqComponent { faqs = FAQS; open = signal(0); }
