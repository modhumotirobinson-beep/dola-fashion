import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CATEGORIES, PRODUCTS, TESTIMONIALS } from '../../core/data/catalog.data';
import { Product } from '../../core/models/models';
import { I18nService } from '../../core/services/i18n.service';
import { ToastService } from '../../core/services/toast.service';
import { ArtComponent, HeroArtComponent } from '../../shared/ui/art.component';
import { ArtSpec } from '../../shared/ui/art';
import { IconComponent } from '../../shared/ui/icon.component';
import { ProductCardComponent } from '../../shared/ui/product-card.component';
import { QuickViewComponent } from '../../shared/ui/quick-view.component';
import { SectionHeadComponent } from '../../shared/ui/section-head.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FormsModule, ArtComponent, HeroArtComponent, IconComponent, ProductCardComponent, QuickViewComponent, SectionHeadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  i18n = inject(I18nService);
  private toast = inject(ToastService);

  cats = CATEGORIES;
  newArrivals = computed(() => PRODUCTS.filter((p) => p.isNew).slice(0, 10));
  best = computed(() => PRODUCTS.filter((p) => p.isBest).slice(0, 4));
  quick = signal<Product | null>(null);
  rail = viewChild<ElementRef<HTMLElement>>('rail');
  testimonials = TESTIMONIALS;
  t = signal(0);
  email = signal('');
  subscribed = signal(false);

  steps = [
    { n: '01', t: 'Choose your design', d: 'Browse our design gallery, upload a reference or describe what you have in mind.' },
    { n: '02', t: 'Book a home visit', d: 'Pick a date and time. A verified female specialist is assigned to you.' },
    { n: '03', t: 'Get measured at home', d: 'Around 25 minutes. You review and approve every measurement on the spot.' },
    { n: '04', t: 'Crafted in our factory', d: 'Cutting, stitching and finishing by our own tailors, tracked stage by stage.' },
    { n: '05', t: 'Quality checked', d: 'A seven-point inspection before anything is packaged for you.' },
    { n: '06', t: 'Delivered to your door', d: 'Beautifully packed. One free alteration within seven days.' },
  ];
  why = [
    { t: 'Measured by women, at your home', d: 'Only verified female specialists visit. You see her name before she arrives and approve everything she records.' },
    { t: 'Your fit, remembered', d: 'Save multiple measurement profiles — regular, loose, occasion — and reuse them on every future order.' },
    { t: 'Made in our own factory', d: 'No middlemen. We cut, stitch, finish and inspect every piece ourselves, so quality stays consistent.' },
    { t: 'Transparent from start to finish', d: 'Follow each stage of your garment — cutting, stitching, finishing, QC — from your account.' },
  ];
  stats = [
    { v: '10–14', l: 'working days for custom pieces' },
    { v: '7', l: 'point quality inspection' },
    { v: '24', l: 'skilled in-house tailors' },
    { v: '1', l: 'free alteration, always' },
  ];
  social: ArtSpec[] = [
    { kind: 'kurti', color: '#b98787', variant: 1, bg: '#ece3d5' },
    { kind: 'fabric', color: '#d6be9c', pattern: 'floral', accent: '#b98787' },
    { kind: 'dress', color: '#2f2c2a', variant: 2, bg: '#e8d9d3' },
    { kind: 'spools', color: '#b98787', bg: '#e8dccb' },
    { kind: 'threepiece', color: '#d7c5a5', variant: 1, pattern: 'jacquard', accent: '#b98787', bg: '#e5d8c3' },
    { kind: 'tape', color: '#f1e8d6', bg: '#e8dccb' },
  ];
  outletArt: ArtSpec = { kind: 'rail', color: '#6d7f6a', accent: '#b98787', bg: '#e7dccb' };
  tapeArt: ArtSpec = { kind: 'tape', color: '#f1e8d6', bg: '#e8dccb' };
  spoolArt: ArtSpec = { kind: 'spools', color: '#b98787', bg: '#e8dccb' };
  fabricArt: ArtSpec = { kind: 'fabric', color: '#d6be9c', pattern: 'jacquard', accent: '#b98787' };
  gownArt: ArtSpec = { kind: 'gown', color: '#7a2f3a', variant: 1, pattern: 'jacquard', accent: '#d6be9c', bg: '#e8d9d3' };

  scrollRail(dir: number): void {
    const el = this.rail()?.nativeElement;
    el?.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: 'smooth' });
  }
  next(d: number): void {
    this.t.update((i) => (i + d + this.testimonials.length) % this.testimonials.length);
  }
  subscribe(): void {
    if (!/^\S+@\S+\.\S+$/.test(this.email())) { this.toast.show('Please enter a valid email address.', 'warn'); return; }
    this.subscribed.set(true);
    this.toast.show('Subscribed (demo — no email is sent in this preview).', 'info');
  }
}
