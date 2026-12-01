import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { productViews } from '../../core/data/catalog.data';
import { PhotoService } from '../../core/services/photo.service';
import { Product } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../pipes';
import { ArtComponent } from './art.component';
import { ModalComponent } from './modal.component';

@Component({
  selector: 'app-quick-view',
  standalone: true,
  imports: [ModalComponent, ArtComponent, RouterLink, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [open]="!!product()" [title]="product()?.name ?? ''" size="wide" (closed)="closed.emit()">
      @if (product(); as p) {
        <div class="qv">
          <app-art [spec]="view()" ratio="3 / 4" />
          <div class="stack">
            <div class="price big"><span class="now">{{ p.price | bdt }}</span>@if (p.compareAt) { <span class="was">{{ p.compareAt | bdt }}</span> }</div>
            <p class="muted">{{ p.fabric }} · SKU {{ p.sku }}</p>
            <p>{{ p.description }}</p>
            <div class="field"><span class="label">Colour — {{ colorName() }}</span>
              <div class="row">@for (c of p.colors; track c.hex) { <button class="swatch" type="button" [style.background]="c.hex" [class.is-active]="color() === c.hex" (click)="color.set(c.hex)" [attr.aria-label]="c.name"></button> }</div>
            </div>
            <div class="field"><span class="label">Size</span>
              <div class="row row--wrap">@for (s of p.sizes; track s) { <button class="size-btn" type="button" [class.is-active]="size() === s" [class.is-out]="p.soldOut.includes(s)" (click)="size.set(s)">{{ s }}</button> }</div>
            </div>
            <div class="row">
              <button class="btn btn--lg" style="flex:1" type="button" (click)="add()">Add to bag</button>
              <a class="btn btn--outline btn--lg" [routerLink]="['/product', p.slug]" (click)="closed.emit()">Full details</a>
            </div>
          </div>
        </div>
      }
    </app-modal>
  `,
  styles: [`.qv{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:36px}.big{font-size:1.5rem;font-family:var(--font-display)}@media(max-width:720px){.qv{grid-template-columns:1fr}}`],
})
export class QuickViewComponent {
  product = input<Product | null>(null);
  closed = output<void>();
  private cart = inject(CartService);
  private toast = inject(ToastService);
  color = signal('');
  size = signal('M');
  colorName = computed(() => this.product()?.colors.find((c) => c.hex === this.color())?.name ?? '');
  private photos = inject(PhotoService);
  view = computed(() => { const v = productViews(this.product()!, this.color()); return this.photos.gallery(v)[0] ?? v[0]; });
  constructor() {
    effect(() => {
      const p = this.product();
      if (p) { this.color.set(p.colors[0].hex); this.size.set(p.sizes.find((s) => !p.soldOut.includes(s) && s === 'M') ?? p.sizes[2]); }
    }, { allowSignalWrites: true });
  }
  add(): void {
    const p = this.product(); if (!p) return;
    this.cart.add(p.id, this.size(), this.colorName());
    this.toast.show(`${p.name} added to your bag`);
    this.closed.emit();
    this.cart.drawerOpen.set(true);
  }
}
