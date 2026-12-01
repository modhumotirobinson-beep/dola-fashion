import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_ART } from '../../core/data/site-art';
import { ArtSpec } from '../../shared/ui/art';
import { ArtComponent } from '../../shared/ui/art.component';
import { INFO_STYLES } from './info.styles';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, ArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero"><div class="container"><span class="eyebrow">About us</span><h1>Fashion designed around you.</h1><p class="lead">DOLA FASHION is a Dhaka women’s fashion house that makes ready-to-wear and made-to-measure clothing in its own factory — and brings the tailor’s fitting to your front door.</p></div></section>
    <div class="container body">
      <div class="two"><app-art [spec]="a" ratio="4 / 5" /><div class="prose"><h2 style="margin-top:0">What we do</h2><p>We design three-piece sets, kurtis and dresses for women who want to look considered without effort. Every piece is cut and stitched by our own team, so we control the fabric, the fit and the finish.</p><p>For clothes made just for you, a trained female specialist measures you at home. You approve every number, and we remember it, so your next order is effortless.</p><a routerLink="/our-story" class="link">Read our story</a></div></div>
      <div class="stats"><div><b>6,400+</b><span>Garments made</span></div><div><b>1,286</b><span>Customers</span></div><div><b>24</b><span>In-house tailors</span></div><div><b>7</b><span>Female specialists</span></div></div>
      <div class="vals"><div><h4>Made to fit</h4><p>Standard sizing is a compromise. We would rather measure you.</p></div><div><h4>Honest craft</h4><p>Real fabrics, clean finishing, and prices that make sense.</p></div><div><h4>Respect for privacy</h4><p>Your measurements are sensitive. We protect them like it.</p></div></div>
      <p class="demo-note" style="margin-top:40px">Figures shown are sample content for the design preview.</p>
    </div>
  `,
  styles: [INFO_STYLES],
})
export class AboutComponent { a: ArtSpec = SITE_ART.about; }

@Component({
  selector: 'app-story',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero"><div class="container"><span class="eyebrow">Our story</span><h1>It started with a measuring tape.</h1><p class="lead">A short history of how a single tailoring table became a fashion house.</p></div></section>
    <div class="container body"><div class="prose" style="margin-inline:auto">
      <p>The idea for DOLA FASHION began with a simple frustration: so many women we knew avoided tailors. Shops felt crowded, measuring felt awkward, and a poor fit meant a wasted fabric and a wasted Eid.</p>
      <h2>A fitting without the shop</h2><p>We trained a small team of women to take measurements at customers’ homes — carefully, privately and with the customer’s approval of every number. The response told us we were onto something.</p>
      <h2>Our own factory</h2><p>To keep quality and timelines in our hands, we built a production floor in Dhaka: cutting, stitching, finishing and a quality-control step that no garment skips.</p>
      <h2>Today</h2><p>We make ready-to-wear and made-to-measure clothing, keep a boutique at Jamuna Future Park, and continue to put the fit first.</p>
      <div style="margin-top:32px"><a routerLink="/book" class="btn">Book home measurement</a></div>
      <p class="demo-note" style="margin-top:32px">Story text is sample content for the design preview.</p>
    </div></div>`,
  styles: [INFO_STYLES],
})
export class StoryComponent {}

@Component({
  selector: 'app-outlet',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero"><div class="container"><span class="eyebrow">Our outlet</span><h1>Jamuna Future Park</h1><p class="lead">Visit the boutique to see fabrics in person, try ready-to-wear and be measured by our team.</p></div></section>
    <div class="container body"><div class="two">
      <div><dl class="dl"><div><dt>Address</dt><dd>Level 3, Jamuna Future Park, Kuril, Dhaka 1229</dd></div><div><dt>Hours</dt><dd>Daily 10:00 – 22:00</dd></div><div><dt>Services</dt><dd>Ready-to-wear · Outlet measurement · Alterations · Order pickup</dd></div><div><dt>Phone</dt><dd>+880 1XXX-XXXXXX <span class="muted small">(placeholder)</span></dd></div></dl>
        <div class="row row--wrap" style="gap:14px;margin-top:28px"><a routerLink="/book" [queryParams]="{}" class="btn">Book outlet measurement</a><a class="btn btn--outline" href="https://www.google.com/maps/search/?api=1&query=Jamuna+Future+Park+Dhaka" target="_blank" rel="noopener">Get directions</a></div></div>
      <div class="map"><svg viewBox="0 0 400 300" role="img" aria-label="Stylised map"><rect width="400" height="300" fill="#e8dfd0"/><path d="M0 210 Q120 170 220 200 T400 150" stroke="#f7f3ed" stroke-width="18" fill="none"/><path d="M110 0 L150 300" stroke="#f7f3ed" stroke-width="12"/><path d="M0 90 L400 120" stroke="#f7f3ed" stroke-width="8"/><circle cx="215" cy="150" r="30" fill="#b98787" opacity=".2"/><circle cx="215" cy="150" r="9" fill="#252525"/><text x="215" y="190" text-anchor="middle" font-size="13" fill="#252525" font-family="Inter">DOLA FASHION</text></svg></div>
    </div></div>`,
  styles: [INFO_STYLES, `.map svg { width: 100%; height: auto; border: 1px solid var(--line); display: block; }`],
})
export class OutletComponent {}
