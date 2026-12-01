import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotoService } from '../../core/services/photo.service';
import { renderHero } from './art';

/**
 * Homepage hero artwork. Priority:
 *  1. `photos/site/hero.*`                       → one full-bleed editorial photo
 *  2. two photos from the fallback pools         → a two-up lookbook
 *  3. generated SVG rail of garments
 */
@Component({
  selector: 'app-hero-art',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-photo]': "mode() !== 'svg'" },
  template: `
    @switch (mode()) {
      @case ('single') {
        <img class="one" [src]="single()" alt="Dola Fashion — women's three piece and dresses" fetchpriority="high" />
      }
      @case ('pair') {
        <div class="two">
          @for (u of pair(); track u) { <img [src]="u" alt="" fetchpriority="high" /> }
        </div>
      }
      @default {
        <div class="svg" [innerHTML]="html()"></div>
      }
    }
  `,
  styles: [
    `
      :host {
        display: block;
        position: absolute;
        inset: 0;
      }
      .svg,
      .svg ::ng-deep svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 20%;
      }
      .two {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        height: 100%;
        background: var(--ivory-2);
      }
      .two img:nth-child(2) {
        object-position: 50% 12%;
      }
    `,
  ],
})
export class HeroArtComponent {
  theme = input<'light' | 'dark'>('light');
  private san = inject(DomSanitizer);
  private photos = inject(PhotoService);
  html = computed(() => this.san.bypassSecurityTrustHtml(renderHero(this.theme())));
  single = computed(() => this.photos.exact('site/hero'));
  pair = computed(() => {
    const a = this.photos.pool('three-piece,kurti', 0) ?? this.photos.pool('gown,dress', 0);
    const b = this.photos.pool('dress,gown', 1) ?? this.photos.pool('kurti,three-piece', 1);
    return a && b && a !== b ? [a, b] : [];
  });
  mode = computed<'single' | 'pair' | 'svg'>(() => (this.single() ? 'single' : this.pair().length ? 'pair' : 'svg'));
}
