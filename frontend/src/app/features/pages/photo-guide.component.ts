import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { POOLS, PhotoSlot, SlotGroup, photoSlots } from '../../core/data/photo-slots';
import { PhotoService } from '../../core/services/photo.service';
import { ArtComponent } from '../../shared/ui/art.component';

type Status = 'photo' | 'pool' | 'art';

@Component({
  selector: 'app-photo-guide',
  standalone: true,
  imports: [ArtComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="head">
      <div class="container">
        <span class="eyebrow">Photography guide · design preview tool</span>
        <h1>Replace the artwork with real dress photos</h1>
        <p class="lead">Every image slot on the site is photo-first. Drop real photographs into <code>frontend/public/photos/</code> and they appear automatically; any slot without a photo keeps its generated artwork.</p>
      </div>
    </section>

    <div class="container body">
      <p class="easy"><b>Easiest way:</b> open <a routerLink="/admin/products">Admin → Products</a>, click <b>Photos</b> on a product (or <b>Add photos by category</b> to fill a whole category at once) and choose pictures from your computer. They show on the website immediately. <span class="muted">In this preview they are saved in your own browser only; use the folder method below to share photos with everyone who opens the deployed site.</span></p>
      <div class="how">
        <div><b>1 · Quick start (pools)</b><p>Put 6–10 photos per category in <code>photos/pool/kurti/</code>, <code>pool/three-piece/</code>, <code>pool/dress/</code>, <code>pool/gown/</code>. Every product, design and tile in that category fills from the pool — the fastest way to show management a fully photographic site.</p></div>
        <div><b>2 · Exact photos</b><p>For a specific product, save <code>photos/products/&lt;slug&gt;/1.jpg</code> (front), <code>2</code> (hover/angle), <code>3</code> (back), <code>4</code> (fabric). Exact photos always win over pool photos. Colour-specific: <code>products/&lt;slug&gt;/&lt;colour&gt;/1.jpg</code>.</p></div>
        <div><b>3 · Refresh</b><p>Run <code>npm run photos</code> (it also runs on <code>npm start</code> and every build), then reload. Commit and push to redeploy the GitHub Pages preview.</p></div>
      </div>

      <div class="stats">
        <div><b>{{ photos.count() }}</b><span>photos found</span></div>
        <div><b>{{ counts().photo }}</b><span>slots with an exact photo</span></div>
        <div><b>{{ counts().pool }}</b><span>slots filled from pools</span></div>
        <div><b>{{ counts().art }}</b><span>slots still on artwork</span></div>
      </div>

      <h3>Fallback pools</h3>
      <div class="pools">
        @for (p of pools; track p.name) {
          <div class="pool"><b>pool/{{ p.name }}/</b><span>{{ size(p.name) }} photo{{ size(p.name) === 1 ? '' : 's' }}</span><small>{{ p.note }}</small></div>
        }
      </div>

      <div class="bar">
        <div class="tabs" role="tablist">
          @for (g of groups; track g) {
            <button type="button" role="tab" [class.on]="group() === g" (click)="group.set(g)">{{ g }} <i>{{ groupCount(g) }}</i></button>
          }
        </div>
        <label class="chk"><input type="checkbox" [checked]="onlyMissing()" (change)="onlyMissing.set(!onlyMissing())" /> Only slots without an exact photo</label>
        <button type="button" class="btn btn--ghost btn--sm" (click)="download()">Download checklist (CSV)</button>
      </div>

      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>Preview</th><th>Slot</th><th>Save as</th><th>Status</th></tr></thead>
          <tbody>
            @for (r of rows(); track r.s.key) {
              <tr>
                <td class="pv"><app-art [spec]="r.s.spec" ratio="3 / 4" /></td>
                <td><b>{{ r.s.label }}</b><small>{{ r.s.note }}</small></td>
                <td><code>photos/{{ r.s.key }}.jpg</code></td>
                <td><span class="st" [class]="r.st">{{ r.st === 'photo' ? 'Exact photo' : r.st === 'pool' ? 'Pool photo' : 'Artwork' }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="muted small">Formats: JPG, PNG, WebP or AVIF. Aim for 1200 px on the long edge and under 300 KB each (<code>npm run photos:optimize</code> does this for you). Use only photographs you own or have licensed.</p>
    </div>
  `,
  styles: [`
    .head { padding: 72px 0 40px; background: var(--ivory-2); h1 { font-size: clamp(2rem, 4vw, 3rem); margin: 8px 0 16px; } .lead { max-width: 720px; } }
    .body { padding-block: 48px 96px; }
    code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .86em; background: var(--ivory-2); padding: 1px 6px; }
    .easy { background: var(--ivory-2); padding: 18px 22px; margin: 0 0 32px; line-height: 1.65; font-size: 14.5px; a { text-decoration: underline; } }
    .how { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-bottom: 40px; b { display: block; font-weight: 500; margin-bottom: 6px; } p { margin: 0; color: var(--ink-2); font-size: 14px; line-height: 1.65; } @media (max-width: 900px) { grid-template-columns: 1fr; gap: 20px; } }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid var(--line); margin-bottom: 40px; > div { padding: 22px; border-right: 1px solid var(--line); &:last-child { border: 0; } } b { display: block; font-family: var(--font-display); font-size: 2rem; font-weight: 400; } span { font-size: 12px; color: var(--ink-3); } @media (max-width: 700px) { grid-template-columns: repeat(2, 1fr); > div { border-bottom: 1px solid var(--line); } } }
    h3 { font-size: 1.3rem; margin: 0 0 14px; }
    .pools { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-bottom: 44px; @media (max-width: 1000px) { grid-template-columns: repeat(2, 1fr); } }
    .pool { border: 1px solid var(--line); padding: 14px; display: grid; gap: 2px; b { font-weight: 500; font-size: 13px; } span { font-family: var(--font-display); font-size: 1.4rem; } small { color: var(--ink-3); font-size: 11.5px; line-height: 1.4; } }
    .bar { display: flex; flex-wrap: wrap; gap: 16px 24px; align-items: center; justify-content: space-between; margin-bottom: 18px; }
    .tabs { display: flex; flex-wrap: wrap; gap: 4px; button { border: 0; background: transparent; padding: 10px 14px; font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); border-bottom: 1px solid transparent; i { font-style: normal; opacity: .7; margin-left: 4px; } &.on { color: var(--ink); border-color: var(--ink); } } }
    .chk { font-size: 13px; display: inline-flex; gap: 8px; align-items: center; }
    .table-wrap { overflow-x: auto; border: 1px solid var(--line); max-height: 720px; overflow-y: auto; }
    .tbl { width: 100%; border-collapse: collapse; th { position: sticky; top: 0; background: var(--white); text-align: left; font-size: 10.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); font-weight: 500; padding: 12px 16px; border-bottom: 1px solid var(--line); z-index: 1; } td { padding: 10px 16px; border-bottom: 1px solid var(--line); vertical-align: middle; font-size: 13.5px; } td small { display: block; color: var(--ink-3); font-size: 12px; margin-top: 2px; } .pv { width: 64px; app-art { width: 44px; } } }
    .st { font-size: 10.5px; letter-spacing: .12em; text-transform: uppercase; padding: 4px 9px; background: var(--ivory-2); color: var(--ink-3); &.photo { background: #e3ece1; color: #3f6a43; } &.pool { background: #f3e7d1; color: #8a6a2c; } }
  `],
})
export class PhotoGuideComponent {
  photos = inject(PhotoService);
  pools = POOLS;
  groups: SlotGroup[] = ['Site', 'Categories', 'Products', 'Designs', 'Fabrics', 'Blog'];
  group = signal<SlotGroup>('Site');
  onlyMissing = signal(false);

  private all = computed(() => {
    this.photos.count(); // re-evaluate once the manifest is loaded
    return photoSlots().map((s) => ({ s, st: this.status(s) }));
  });
  rows = computed(() => this.all().filter((r) => r.s.group === this.group() && (!this.onlyMissing() || r.st !== 'photo')));
  counts = computed(() => {
    const a = this.all();
    return { photo: a.filter((r) => r.st === 'photo').length, pool: a.filter((r) => r.st === 'pool').length, art: a.filter((r) => r.st === 'art').length };
  });

  size = (n: string) => this.photos.poolSizes()[n] ?? 0;
  groupCount = (g: SlotGroup) => this.all().filter((r) => r.s.group === g).length;

  private status(s: PhotoSlot): Status {
    if (this.photos.hasExact(s.spec)) return 'photo';
    return this.photos.resolve(s.spec) ? 'pool' : 'art';
  }

  download(): void {
    const q = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = ['Group,Slot,Save as,Status,Notes', ...this.all().map((r) => [r.s.group, q(r.s.label), `photos/${r.s.key}.jpg`, r.st, q(r.s.note)].join(','))];
    const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'dola-photo-checklist.csv'; a.click();
    URL.revokeObjectURL(url);
  }
}
