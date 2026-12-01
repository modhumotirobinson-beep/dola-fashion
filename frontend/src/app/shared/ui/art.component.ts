import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotoService } from '../../core/services/photo.service';
import { ArtSpec, renderArt } from './art';

/**
 * Photo-first image slot.
 * Shows a real photograph when one exists for the slot (exact file, or the category pool),
 * otherwise the generated studio artwork. One aspect ratio keeps every grid aligned.
 */
@Component({
  selector: 'app-art',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.aspect-ratio]': 'ratio()', '[class.is-photo]': '!!url()', '[class.is-empty]': 'photoOnly() && !url()' },
  template: `
    @if (url(); as u) {
      <img [src]="u" [alt]="alt()" loading="lazy" decoding="async" [style.object-position]="focus()" (error)="bad.set(u)" />
    } @else if (!photoOnly()) {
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
      :host(.is-empty) {
        background: transparent;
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
  /** explicit image URL (wins over everything) */
  src = input<string | null>(null);
  alt = input('');
  ratio = input('3 / 4');
  /** draw nothing instead of the SVG when no photo exists (used for hover images) */
  photoOnly = input(false);
  /** CSS object-position — keeps heads/necklines in frame when a photo is cropped */
  focus = input('50% 18%');

  private san = inject(DomSanitizer);
  private photos = inject(PhotoService);
  protected bad = signal<string | null>(null);

  url = computed(() => {
    const u = this.src() ?? this.photos.resolve(this.spec());
    return u && u !== this.bad() ? u : null;
  });
  html = computed(() => {
    const s = this.spec();
    return s ? this.san.bypassSecurityTrustHtml(renderArt(s)) : '';
  });
}
