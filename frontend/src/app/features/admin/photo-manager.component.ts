import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { PhotoService } from '../../core/services/photo.service';
import { ToastService } from '../../core/services/toast.service';
import { ArtSpec } from '../../shared/ui/art';
import { ArtComponent } from '../../shared/ui/art.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ModalComponent } from '../../shared/ui/modal.component';

export interface PhotoSlotDef {
  label: string;
  hint: string;
  key: string;
  spec: ArtSpec;
}

const NOTE = 'Photos you add here are saved in this browser only (design preview). In the full system they are stored on the server and shown to every visitor.';
const BAD = 'That file could not be read. Please use a JPG, PNG or WebP photo.';

/** Popup: add / replace / remove the photos of one product or design */
@Component({
  selector: 'app-photo-slots',
  standalone: true,
  imports: [ModalComponent, ArtComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [open]="true" [title]="title()" size="wide" (closed)="closed.emit()">
      <p class="lead small">Choose a photo from your computer for each view. It appears on the website straight away.</p>
      <div class="slots">
        @for (s of slots(); track s.key) {
          <div class="slot">
            <app-art [spec]="plain(s.spec)" ratio="3 / 4" />
            <b>{{ s.label }}</b>
            <small>{{ s.hint }}</small>
            <span class="st" [class.on]="photos.isUploaded(s.key)" [class.folder]="!photos.isUploaded(s.key) && photos.hasExact(s.spec)">{{ status(s) }}</span>
            <div class="btns">
              <label class="btn btn--sm" [class.busy]="busy()"><app-icon name="camera" [size]="15" /> {{ photos.isUploaded(s.key) ? 'Replace' : 'Choose photo' }}<input type="file" accept="image/*" hidden (change)="pick(s, $event)" /></label>
              @if (photos.isUploaded(s.key)) { <button type="button" class="btn btn--sm btn--ghost" (click)="remove(s)" aria-label="Remove photo"><app-icon name="trash" [size]="15" /></button> }
            </div>
          </div>
        }
      </div>
      <p class="note">{{ note }}</p>
      <div modal-footer><button class="btn" type="button" (click)="closed.emit()">Done</button></div>
    </app-modal>
  `,
  styles: [`
    .slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 20px; margin-top: 16px; }
    .slot { display: grid; gap: 4px; align-content: start; app-art { border: 1px solid var(--line); margin-bottom: 8px; } b { font-weight: 500; font-size: 14px; } small { color: var(--ink-3); font-size: 12px; line-height: 1.4; } }
    .st { font-size: 10.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin: 4px 0 6px; &.on { color: #3f6a43; } &.folder { color: #8a6a2c; } }
    .btns { display: flex; gap: 6px; flex-wrap: wrap; }
    .btn.busy { opacity: .6; pointer-events: none; }
    label.btn { cursor: pointer; display: inline-flex; align-items: center; gap: 7px; }
    .note { font-size: 12.5px; color: var(--ink-3); margin: 20px 0 0; line-height: 1.55; }
  `],
})
export class PhotoSlotsComponent {
  title = input.required<string>();
  slots = input.required<PhotoSlotDef[]>();
  closed = output<void>();
  photos = inject(PhotoService);
  private toast = inject(ToastService);
  busy = signal(false);
  note = NOTE;

  /** preview shows only this slot's own photo (or artwork) — never a pool photo */
  plain(s: ArtSpec): ArtSpec { return { ...s, pool: undefined, photoFirst: undefined }; }
  status(s: PhotoSlotDef): string {
    return this.photos.isUploaded(s.key) ? 'Your photo' : this.photos.hasExact(s.spec) ? 'Photo (from folder)' : 'Not added';
  }
  async pick(s: PhotoSlotDef, ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const f = input.files?.[0];
    input.value = '';
    if (!f) return;
    this.busy.set(true);
    try { await this.photos.put(s.key, f); this.toast.show('Photo saved', 'ok'); } catch { this.toast.show(BAD, 'warn'); }
    this.busy.set(false);
  }
  async remove(s: PhotoSlotDef): Promise<void> {
    await this.photos.remove(s.key);
    this.toast.show('Photo removed', 'ok');
  }
}

const POOLS = [
  { id: 'kurti', label: 'Kurti' },
  { id: 'three-piece', label: 'Three piece' },
  { id: 'dress', label: 'Dress' },
  { id: 'gown', label: 'Gown / Anarkali' },
  { id: 'fabric', label: 'Fabric close-ups' },
];

/** Popup: add many photos to a category at once — used for every product in it that has no photo of its own */
@Component({
  selector: 'app-photo-bulk',
  standalone: true,
  imports: [ModalComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [open]="true" title="Add photos by category" size="wide" (closed)="closed.emit()">
      <p class="lead small">The quickest way to fill the whole shop with real photos: pick a category and add several photos at once. Every product in that category that has no photo of its own will use them.</p>
      <div class="cats">
        @for (p of pools; track p.id) {
          <button type="button" class="chip" [class.on]="cat() === p.id" (click)="cat.set(p.id)">{{ p.label }} <i>{{ size(p.id) }}</i></button>
        }
      </div>
      <label class="drop" [class.busy]="busy()">
        <app-icon name="upload" [size]="22" />
        <b>Add photos to “{{ catLabel() }}”</b>
        <span>Select one or many photos (JPG, PNG, WebP) — {{ busy() ? 'saving…' : 'click to browse' }}</span>
        <input type="file" accept="image/*" multiple hidden (change)="pick($event)" />
      </label>
      @if (uploaded().length) {
        <h4>Your photos in “{{ catLabel() }}”</h4>
        <div class="grid">
          @for (u of uploaded(); track u.key) {
            <div class="t"><img [src]="u.url" alt="" /><button type="button" class="x" (click)="remove(u.key)" aria-label="Remove photo"><app-icon name="close" [size]="14" /></button></div>
          }
        </div>
      } @else {
        <p class="muted small">No photos added to this category yet.</p>
      }
      <p class="note">{{ note }}</p>
      <div modal-footer>
        @if (photos.uploadCount()) { <button class="btn btn--outline" type="button" (click)="clearAll()">Remove all my uploaded photos ({{ photos.uploadCount() }})</button> }
        <button class="btn" type="button" (click)="closed.emit()">Done</button>
      </div>
    </app-modal>
  `,
  styles: [`
    .cats { display: flex; gap: 8px; flex-wrap: wrap; margin: 16px 0; }
    .chip { border: 1px solid var(--line); background: var(--white); padding: 9px 14px; font-size: 12.5px; i { font-style: normal; color: var(--ink-3); margin-left: 6px; } &.on { background: var(--charcoal); color: var(--ivory); border-color: var(--charcoal); i { color: var(--champagne); } } }
    .drop { display: grid; justify-items: center; gap: 4px; text-align: center; padding: 28px; border: 1px dashed var(--champagne-deep, #b79a6c); background: var(--ivory); cursor: pointer; margin-bottom: 20px; span { font-size: 12.5px; color: var(--ink-3); } &:hover { background: var(--ivory-2); } &.busy { opacity: .6; pointer-events: none; } }
    h4 { font-size: 1rem; margin: 8px 0 12px; font-weight: 500; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; }
    .t { position: relative; aspect-ratio: 3/4; img { width: 100%; height: 100%; object-fit: cover; display: block; } .x { position: absolute; top: 4px; right: 4px; width: 24px; height: 24px; border: 0; border-radius: 50%; background: rgba(255,255,255,.92); display: grid; place-items: center; } }
    .note { font-size: 12.5px; color: var(--ink-3); margin: 20px 0 0; line-height: 1.55; }
  `],
})
export class PhotoBulkComponent {
  closed = output<void>();
  photos = inject(PhotoService);
  private toast = inject(ToastService);
  pools = POOLS;
  cat = signal('kurti');
  busy = signal(false);
  note = NOTE;
  size = (id: string) => this.photos.poolSizes()[id] || 0;
  catLabel = computed(() => POOLS.find((p) => p.id === this.cat())?.label ?? '');
  uploaded = computed(() => (this.photos.uploadCount(), this.photos.uploadedPool(this.cat())));

  async pick(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) return;
    this.busy.set(true);
    let ok = 0;
    const stamp = Date.now();
    for (const [i, f] of files.entries()) {
      try { await this.photos.put(`pool/${this.cat()}/u${stamp}-${String(i).padStart(3, '0')}`, f); ok++; } catch { /* skip unreadable */ }
    }
    this.busy.set(false);
    this.toast.show(ok === files.length ? `${ok} photo${ok === 1 ? '' : 's'} added to ${this.catLabel()}` : `${ok} of ${files.length} photos added — some files could not be read`, ok ? 'ok' : 'warn');
  }
  async remove(key: string): Promise<void> { await this.photos.remove(key); }
  async clearAll(): Promise<void> {
    if (!confirm('Remove every photo you uploaded in this browser? Folder photos are not affected.')) return;
    await this.photos.clearUploads();
    this.toast.show('All uploaded photos removed', 'ok');
  }
}
