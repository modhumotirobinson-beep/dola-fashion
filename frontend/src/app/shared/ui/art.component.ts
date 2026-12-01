import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ArtSpec, renderArt, renderHero } from './art';

/**
 * Renders either a real photo (`src`) or the generated studio artwork (`spec`).
 * Keeps one aspect ratio across every card so grids stay perfectly aligned.
 */
@Component({
  selector: 'app-art',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.aspect-ratio]': 'ratio()' },
  template: `
    @if (src()) {
      <img [src]="src()" [alt]="alt()" loading="lazy" />
    } @else {
      <div class="svg" [innerHTML]="html()"></div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        position: relative;
        overflow: hidden;
        background: var(--ivory-2);
      }
      .svg,
      img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .svg ::ng-deep svg {
        width: 100%;
        height: 100%;
        display: block;
      }
    `,
  ],
})
export class ArtComponent {
  spec = input<ArtSpec | null>(null);
  src = input<string | null>(null);
  alt = input('');
  ratio = input('3 / 4');
  private san = inject(DomSanitizer);
  html = computed(() => {
    const s = this.spec();
    return s ? this.san.bypassSecurityTrustHtml(renderArt(s)) : '';
  });
}

@Component({
  selector: 'app-hero-art',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="svg" [innerHTML]="html()"></div>`,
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
    `,
  ],
})
export class HeroArtComponent {
  theme = input<'light' | 'dark'>('light');
  private san = inject(DomSanitizer);
  html = computed(() => this.san.bypassSecurityTrustHtml(renderHero(this.theme())));
}
