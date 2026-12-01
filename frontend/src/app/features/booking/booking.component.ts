import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DESIGNS, FABRICS, LENGTHS, NECKLINES, PALETTE, SLEEVES } from '../../core/data/catalog.data';
import { AREAS, SLOTS, STAFF, isoDay } from '../../core/data/ops.data';
import { SITE_ART } from '../../core/data/site-art';
import { PhotoService } from '../../core/services/photo.service';
import { Booking } from '../../core/models/models';
import { BookingDraft, BookingService } from '../../core/services/booking.service';
import { MeasureService } from '../../core/services/measure.service';
import { ToastService } from '../../core/services/toast.service';
import { BdtPipe } from '../../shared/pipes';
import { ArtSpec } from '../../shared/ui/art';
import { ArtComponent } from '../../shared/ui/art.component';
import { IconComponent } from '../../shared/ui/icon.component';

const CATS = [
  { id: 'Three Piece', kind: 'threepiece', making: 3200, meters: 6.5, match: ['three-piece'], blurb: 'Kameez, trouser & dupatta' },
  { id: 'Kurti', kind: 'kurti', making: 1700, meters: 2.5, match: ['kurti'], blurb: 'Everyday & festive kurti' },
  { id: 'Dress', kind: 'dress', making: 3800, meters: 3.5, match: ['dress', 'gown'], blurb: 'Midi, A-line, evening & gowns' },
  { id: 'Other custom outfit', kind: 'gown', making: 5200, meters: 5, match: ['three-piece', 'kurti', 'dress', 'gown'], blurb: 'Anarkali, lehenga, co-ords & more' },
];

/** find a design-variant number that yields the chosen neckline (0-2) and sleeve (0-3) in the art engine */
function variantFor(neck: number, sleeveIdx: number): number {
  const wantMod4 = ({ 0: 3, 1: 0, 2: 2, 3: 1 } as Record<number, number>)[sleeveIdx];
  for (let v = 0; v < 12; v++) if (v % 3 === neck && v % 4 === wantMod4) return v;
  return 0;
}

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink, ArtComponent, IconComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss',
})
export class BookingComponent {
  bs = inject(BookingService);
  private measures = inject(MeasureService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  d = this.bs.draft;
  step = signal(0);
  errors = signal<Record<string, string>>({});
  confirmed = signal<Booking | null>(null);
  busy = signal(false);
  previewUrl = signal('');

  labels = ['Service', 'Category', 'Design', 'Fabric & details', 'Your details', 'Confirm'];
  services = [
    { id: 'Home Measurement', price: 500, t: 'Home measurement', d: 'A verified female specialist visits you and measures you in comfort.', tag: 'Most popular', icon: 'home' },
    { id: 'Existing Measurement', price: 0, t: 'Use existing measurement', d: 'Reuse an approved profile saved in your account. No visit needed.', tag: 'Free', icon: 'ruler' },
    { id: 'Outlet Measurement', price: 0, t: 'Outlet measurement', d: 'Visit us at Jamuna Future Park, Level 3. Walk-in friendly with a booked slot.', tag: 'Free', icon: 'pin' },
  ];
  cats = CATS;
  catArt = (id: string): ArtSpec => SITE_ART.book[id];
  private photos = inject(PhotoService);
  /** true when the live preview is showing a real photograph (it then can't reflect neckline/sleeve choices) */
  previewIsPhoto = computed(() => !!this.photos.resolve(this.preview()));
  fabrics = FABRICS;
  palette = PALETTE;
  necklines = NECKLINES;
  sleeves = SLEEVES;
  lengths = LENGTHS;
  areas = AREAS;
  minDate = isoDay(0);
  maxDate = isoDay(45);
  profiles = this.measures.profiles;
  payments = [
    { id: 'bkash', t: 'bKash' }, { id: 'nagad', t: 'Nagad' }, { id: 'card', t: 'Card' }, { id: 'pay-at-visit', t: 'Pay at visit (cash)' },
  ];

  constructor() {
    this.route.queryParamMap.subscribe((m) => {
      const design = m.get('design');
      const cat = m.get('category');
      if (design) {
        const dd = DESIGNS.find((x) => x.id === design);
        if (dd) this.bs.patch({ designMode: 'browse', designId: dd.id, category: dd.category === 'three-piece' ? 'Three Piece' : dd.category === 'kurti' ? 'Kurti' : 'Dress', color: this.d().color || '' });
      } else if (cat) {
        this.bs.patch({ category: cat === 'three-piece' ? 'Three Piece' : cat === 'kurti' ? 'Kurti' : cat === 'dress' ? 'Dress' : '' });
      }
    });
    // keep the chosen slot valid if the area/date changes
    effect(() => {
      const d = this.d();
      if (d.slot && this.slotMap().find((s) => s.slot === d.slot)?.free === 0) this.bs.patch({ slot: '' });
    }, { allowSignalWrites: true });
  }

  isHome = computed(() => this.d().service === 'Home Measurement');
  isOutlet = computed(() => this.d().service === 'Outlet Measurement');
  isExisting = computed(() => this.d().service === 'Existing Measurement');
  needsAppointment = computed(() => this.isHome() || this.isOutlet());
  cat = computed(() => CATS.find((c) => c.id === this.d().category));
  approvedProfiles = computed(() => this.profiles().filter((p) => p.status === 'Approved'));
  designs = computed(() => { const c = this.cat(); return DESIGNS.filter((x) => !c || c.match.includes(x.category)); });
  design = computed(() => DESIGNS.find((x) => x.id === this.d().designId));
  fabric = computed(() => FABRICS.find((f) => f.id === this.d().fabricId));
  colorName = computed(() => PALETTE.find((c) => c.hex === this.d().color)?.name ?? '');

  slotMap = computed(() => {
    const d = this.d();
    if (!d.date || !this.needsAppointment()) return SLOTS.map((slot) => ({ slot, free: 0 }));
    if (this.isOutlet()) return SLOTS.map((slot) => ({ slot, free: 3 }));
    if (!d.area) return SLOTS.map((slot) => ({ slot, free: 0 }));
    return this.bs.slotMap(d.area, d.date);
  });
  coverage = computed(() => (this.d().area ? STAFF.filter((s) => s.verified && s.status === 'Active' && s.areas.includes(this.d().area)).length : 0));

  preview = computed<ArtSpec>(() => {
    const d = this.d();
    const c = this.cat();
    const des = this.design();
    const neck = Math.max(0, NECKLINES.indexOf(d.neckline));
    const sl = Math.max(0, SLEEVES.indexOf(d.sleeve));
    const floor = d.length === 'Floor length';
    const kind = (des ? (des.art.kind as ArtSpec['kind']) : (c?.kind ?? 'dress') as ArtSpec['kind']);
    const k = kind === 'dress' && floor ? 'gown' : kind;
    // A real photo of the chosen design (or category) is shown when one exists; otherwise the live SVG preview
    // that reflects colour, neckline and sleeve choices.
    const ref = des?.art ?? (c ? SITE_ART.book[c.id] : undefined);
    return {
      kind: k, color: d.color || des?.art.color || this.fabric()?.art.color || '#b98787', accent: '#d6be9c', bg: '#ece3d5',
      variant: variantFor(neck, sl), pattern: this.fabric()?.art.pattern ?? des?.art.pattern ?? 'plain',
      photo: ref?.photo, pool: ref?.pool, poolIdx: ref?.poolIdx,
    };
  });

  estimate = computed(() => {
    const c = this.cat(); const f = this.fabric();
    if (!c) return { fabric: 0, making: 0, total: 0 };
    const fabric = f ? Math.round(f.perMeter * c.meters) : 0;
    return { fabric, making: c.making, total: fabric + c.making };
  });
  charge = this.bs.charge;
  payNow = computed(() => (this.d().payment === 'pay-at-visit' ? 0 : this.charge()));

  // ── navigation ─────────────────────────────────────────────
  go(i: number): void {
    if (i <= this.step() || this.validateUpTo(i)) { this.step.set(i); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  }
  next(): void {
    if (!this.validate(this.step())) { this.toast.show('Please complete the highlighted fields.', 'warn'); return; }
    this.errors.set({});
    this.step.update((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  back(): void {
    this.step.update((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  private validateUpTo(i: number): boolean {
    for (let s = 0; s < i; s++) if (!this.validate(s)) { this.step.set(s); this.toast.show('Please finish this step first.', 'warn'); return false; }
    return true;
  }

  validate(s: number): boolean {
    const d = this.d();
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!d.service) e['service'] = 'Choose a service to continue.';
      if (d.service === 'Existing Measurement' && !d.profileId) e['profile'] = 'Select one of your approved measurement profiles.';
    } else if (s === 1) {
      if (!d.category) e['category'] = 'Choose a category.';
    } else if (s === 2) {
      if (!d.designMode) e['mode'] = 'Choose how you would like to select a design.';
      if (d.designMode === 'browse' && !d.designId) e['design'] = 'Select a design from the gallery.';
      if (d.designMode === 'upload' && !d.referenceName) e['ref'] = 'Upload a reference image.';
      if (d.designMode === 'custom' && d.customNote.trim().length < 10) e['note'] = 'Describe your design in a few words (at least 10 characters).';
    } else if (s === 3) {
      if (!d.fabricId) e['fabric'] = 'Choose a fabric.';
      if (!d.color) e['color'] = 'Choose a colour.';
    } else if (s === 4) {
      if (d.name.trim().length < 3) e['name'] = 'Please enter your full name.';
      if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(d.phone.replace(/[\s-]/g, ''))) e['phone'] = 'Enter a valid Bangladeshi mobile number, e.g. 01712 345678.';
      if (!/^\S+@\S+\.\S+$/.test(d.email)) e['email'] = 'Enter a valid email address.';
      if (this.isHome() || this.isExisting()) { if (d.address.trim().length < 8) e['address'] = 'Enter your full address.'; }
      if (this.isHome() && !d.area) e['area'] = 'Select your area.';
      if (this.needsAppointment()) {
        if (!d.date || d.date < this.minDate) e['date'] = 'Choose a date from today onwards.';
        else if (!d.slot) e['slot'] = 'Choose an available time slot.';
      }
    } else if (s === 5) {
      if (!d.consent) e['consent'] = 'Please give your consent to continue.';
    }
    this.errors.set(e);
    return Object.keys(e).length === 0;
  }

  // ── actions ────────────────────────────────────────────────
  set<K extends keyof BookingDraft>(k: K, v: BookingDraft[K]): void {
    this.bs.patch({ [k]: v } as Partial<BookingDraft>);
    if (this.errors()[k as string]) this.errors.update((e) => { const { [k as string]: _, ...rest } = e; return rest; });
  }
  pickService(id: string): void {
    this.bs.patch({ service: id as BookingDraft['service'], slot: '' });
    this.errors.set({});
  }
  pickCategory(id: string): void {
    const c = CATS.find((x) => x.id === id)!;
    const des = this.design();
    this.bs.patch({ category: id, designId: des && !c.match.includes(des.category) ? '' : this.d().designId });
    this.errors.set({});
  }
  onFile(ev: Event): void {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/') || f.size > 8 * 1024 * 1024) { this.toast.show('Please choose an image under 8 MB.', 'warn'); return; }
    this.bs.patch({ referenceName: f.name });
    const r = new FileReader();
    r.onload = () => this.previewUrl.set(String(r.result));
    r.readAsDataURL(f);
    this.errors.set({});
  }
  staffName(id: string | null): string {
    return STAFF.find((s) => s.id === id)?.name ?? '';
  }

  confirm(): void {
    if (!this.validate(5)) { this.toast.show('Your consent is required to confirm.', 'warn'); return; }
    this.busy.set(true);
    // simulated gateway / server round trip
    setTimeout(() => {
      const r = this.bs.create();
      this.busy.set(false);
      if (!r.ok) { this.toast.show(r.reason, 'bad', 5000); this.step.set(4); return; }
      this.confirmed.set(r.booking);
      this.toast.show('Appointment confirmed', 'ok');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 900);
  }
  startOver(): void {
    this.bs.reset();
    this.confirmed.set(null);
    this.step.set(0);
    this.previewUrl.set('');
    this.router.navigate(['/book']);
  }
  downloadIcs(b: Booking): void {
    const [from, to] = b.slot.split('–').map((x) => x.trim().replace(':', ''));
    const day = b.date.replace(/-/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dola Fashion//Booking//EN', 'BEGIN:VEVENT', `UID:${b.id}@dolafashion`, `DTSTAMP:${day}T000000`, `DTSTART:${day}T${from}00`, `DTEND:${day}T${to}00`, `SUMMARY:Dola Fashion — ${b.service}`, `DESCRIPTION:Booking ${b.id}`, `LOCATION:${b.service === 'Outlet Measurement' ? 'Jamuna Future Park, Level 3, Dhaka' : b.address}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a'); a.href = url; a.download = `${b.id}.ics`; a.click(); URL.revokeObjectURL(url);
  }
}
