import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DESIGNS, DESIGN_FILTERS } from '../../core/data/catalog.data';
import { Design } from '../../core/models/models';
import { BdtPipe } from '../../shared/pipes';
import { ArtComponent } from '../../shared/ui/art.component';
import { ModalComponent } from '../../shared/ui/modal.component';

@Component({
  selector: 'app-designs',
  standalone: true,
  imports: [RouterLink, ArtComponent, ModalComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="head"><div class="container">
      <span class="eyebrow">Design gallery</span>
      <h1>Choose a design. We’ll make it <em>yours.</em></h1>
      <p class="lead">Every design carries a unique Design ID. Select one and it travels with your booking, measurements and production order — from your home to our atelier.</p>
    </div></section>

    <section class="container body">
      <div class="filters">
        @for (f of fdefs; track f.key) {
          <label class="f"><span class="label">{{ f.label }}</span>
            <select class="select input--sm" [value]="sel()[f.key]" (change)="set(f.key, $any($event.target).value)">
              <option value="">All</option>
              @for (o of f.opts; track o.id) { <option [value]="o.id">{{ o.label }}</option> }
            </select>
          </label>
        }
        <label class="f"><span class="label">Price — up to {{ price() | bdt }}</span><input type="range" min="2000" max="30000" step="500" [value]="price()" (input)="price.set(+$any($event.target).value)" /></label>
        <button class="btn btn--ghost btn--sm" type="button" (click)="clear()">Clear</button>
      </div>
      <p class="muted count">{{ filtered().length }} designs</p>

      @if (filtered().length) {
        <div class="masonry">
          @for (d of filtered(); track d.id; let i = $index) {
            <article class="tile" [class.tall]="i % 5 === 1" (click)="view.set(d)" tabindex="0" (keydown.enter)="view.set(d)">
              <app-art [spec]="d.art" [ratio]="i % 5 === 1 ? '3 / 4.8' : '3 / 4'" />
              <div class="cap"><span class="id">{{ d.id }}</span><h3>{{ d.name }}</h3><p>From {{ d.priceFrom | bdt }} · {{ d.fabric }}</p></div>
              <span class="pick">View design</span>
            </article>
          }
        </div>
      } @else {
        <div class="none"><h3>No designs match</h3><p class="muted">Loosen a filter — or describe your own design in the booking.</p><a class="btn" routerLink="/book">Request a custom design</a></div>
      }
    </section>

    <app-modal [open]="!!view()" [title]="view()?.name ?? ''" size="wide" (closed)="view.set(null)">
      @if (view(); as d) {
        <div class="dv">
          <app-art [spec]="d.art" ratio="3 / 4" />
          <div class="stack">
            <span class="badge badge--gold badge--plain">{{ d.id }}</span>
            <p class="price big"><span class="now">From {{ d.priceFrom | bdt }}</span></p>
            <dl class="specs">
              <div><dt>Category</dt><dd>{{ catLabel(d.category) }}</dd></div><div><dt>Style</dt><dd>{{ d.style }}</dd></div>
              <div><dt>Colour</dt><dd>{{ d.color }}</dd></div><div><dt>Occasion</dt><dd>{{ d.occasion }}</dd></div><div><dt>Suggested fabric</dt><dd>{{ d.fabric }}</dd></div>
            </dl>
            <p class="muted">Final price depends on your chosen fabric and customisation. Pick fabric, neckline, sleeve and length in the next step.</p>
            <a class="btn btn--lg btn--block" routerLink="/book" [queryParams]="{ design: d.id }" (click)="view.set(null)">Use this design for my order</a>
          </div>
        </div>
      }
    </app-modal>
  `,
  styles: [`
    :host { display: block; }
    .head { padding: 72px 0 48px; background: var(--white); border-bottom: 1px solid var(--line); h1 { max-width: 16ch; } em { color: var(--champagne-deep); } .lead { margin: 0; } }
    .body { padding-block: 40px 96px; }
    .filters { display: flex; flex-wrap: wrap; gap: 16px 20px; align-items: flex-end; padding: 22px 0 26px; border-bottom: 1px solid var(--line); .f { display: grid; gap: 6px; min-width: 150px; flex: 1 1 150px; max-width: 220px; } input[type=range] { accent-color: var(--charcoal); width: 100%; } }
    .count { margin: 18px 0 24px; font-size: 13px; }
    .masonry { columns: 4; column-gap: 24px; @media (max-width: 1100px) { columns: 3; } @media (max-width: 760px) { columns: 2; column-gap: 12px; } }
    .tile { break-inside: avoid; margin-bottom: 36px; position: relative; cursor: pointer; app-art { transition: opacity var(--t-med); } &:hover app-art { opacity: .92; } &:hover .pick { opacity: 1; transform: none; } @media (max-width: 760px) { margin-bottom: 24px; } }
    .cap { padding: 14px 2px 0; .id { font-size: 10.5px; letter-spacing: .2em; color: var(--champagne-deep); } h3 { font-size: 1.15rem; margin: 4px 0 2px; } p { margin: 0; font-size: 12.5px; color: var(--ink-3); } }
    .pick { position: absolute; top: 14px; right: 14px; background: var(--white); font-size: 10.5px; letter-spacing: .16em; text-transform: uppercase; padding: 8px 12px; opacity: 0; transform: translateY(-6px); transition: all var(--t-med) var(--ease); }
    .none { text-align: center; padding: 80px 0; display: grid; gap: 10px; justify-items: center; }
    .dv { display: grid; grid-template-columns: 1fr 1.1fr; gap: 36px; @media (max-width: 720px) { grid-template-columns: 1fr; } }
    .big .now { font-family: var(--font-display); font-size: 1.7rem; }
    .specs { margin: 0; display: grid; gap: 0; div { display: grid; grid-template-columns: 140px 1fr; padding: 11px 0; border-bottom: 1px solid var(--line); } dt { font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); padding-top: 2px; } dd { margin: 0; } }
  `],
})
export class DesignsComponent {
  all = DESIGNS;
  fdefs = [
    { key: 'category', label: 'Category', opts: DESIGN_FILTERS.category },
    { key: 'style', label: 'Style', opts: DESIGN_FILTERS.style.map((s) => ({ id: s, label: s })) },
    { key: 'color', label: 'Colour', opts: DESIGN_FILTERS.color.map((s) => ({ id: s, label: s })) },
    { key: 'occasion', label: 'Occasion', opts: DESIGN_FILTERS.occasion.map((s) => ({ id: s, label: s })) },
    { key: 'fabric', label: 'Fabric', opts: DESIGN_FILTERS.fabric.map((s) => ({ id: s, label: s })) },
  ];
  sel = signal<Record<string, string>>({ category: '', style: '', color: '', occasion: '', fabric: '' });
  price = signal(30000);
  view = signal<Design | null>(null);
  filtered = computed(() => this.all.filter((d) => {
    const s = this.sel();
    return (!s['category'] || d.category === s['category']) && (!s['style'] || d.style === s['style']) && (!s['color'] || d.color === s['color']) &&
      (!s['occasion'] || d.occasion === s['occasion']) && (!s['fabric'] || d.fabric === s['fabric']) && d.priceFrom <= this.price();
  }));
  set(k: string, v: string): void { this.sel.update((s) => ({ ...s, [k]: v })); }
  clear(): void { this.sel.set({ category: '', style: '', color: '', occasion: '', fabric: '' }); this.price.set(30000); }
  catLabel(c: string): string { return DESIGN_FILTERS.category.find((x) => x.id === c)?.label ?? c; }
}
