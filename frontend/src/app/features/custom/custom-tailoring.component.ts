import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DESIGNS, FABRICS, FAQS, TESTIMONIALS } from '../../core/data/catalog.data';
import { BdtPipe } from '../../shared/pipes';
import { ArtComponent } from '../../shared/ui/art.component';
import { ArtSpec } from '../../shared/ui/art';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  selector: 'app-custom-tailoring',
  standalone: true,
  imports: [RouterLink, ArtComponent, IconComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero">
      <div class="container hero-in">
        <div>
          <span class="eyebrow">Custom dress making</span>
          <h1>Made for <em>your</em> body, measured in your home.</h1>
          <p class="lead">A trained female specialist visits you, records your measurements with your approval, and our own factory crafts your design — from three-piece sets to wedding gowns.</p>
          <div class="row row--wrap" style="gap: 14px"><a routerLink="/book" class="btn btn--lg">Book home measurement</a><a routerLink="/designs" class="btn btn--outline btn--lg">Browse designs</a></div>
          <ul class="facts"><li><b>৳500</b> visit, adjusted against your order</li><li><b>10–14</b> working days</li><li><b>1</b> free alteration</li></ul>
        </div>
        <div class="hero-art"><app-art [spec]="a.gown" ratio="3 / 4" /><app-art class="in1" [spec]="a.tape" ratio="1 / 1" /></div>
      </div>
    </section>

    <section class="section">
      <div class="container two">
        <div>
          <span class="eyebrow">Female home measurement service</span>
          <h2>Comfortable, private and precise.</h2>
          <p class="lead">Many women would rather not visit a tailor's shop. So we come to you — and only women do.</p>
        </div>
        <div class="points">
          @for (p of privacy; track p.t) { <div><app-icon name="shield" /><div><h4>{{ p.t }}</h4><p>{{ p.d }}</p></div></div> }
        </div>
      </div>
    </section>

    <section class="section section--white">
      <div class="container">
        <div class="head"><div><span class="eyebrow">Custom design gallery</span><h2>Start from a design you love</h2></div><a routerLink="/designs" class="link">View all designs</a></div>
        <div class="dgrid">
          @for (d of designs; track d.id) {
            <a [routerLink]="['/book']" [queryParams]="{ design: d.id }" class="dcard"><app-art [spec]="d.art" ratio="3 / 4" /><span class="id">{{ d.id }}</span><h4>{{ d.name }}</h4><p>From {{ d.priceFrom | bdt }}</p></a>
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="head"><div><span class="eyebrow">Fabric selection</span><h2>Eight fabrics, chosen for Bangladesh</h2></div></div>
        <div class="fgrid">
          @for (f of fabrics; track f.id) { <div class="fcard"><app-art [spec]="f.art" ratio="1 / 1" /><h4>{{ f.name }}</h4><p class="muted small">{{ f.feel }}</p><p class="small"><b>{{ f.perMeter | bdt }}</b> / metre · {{ f.bestFor }}</p></div> }
        </div>
      </div>
    </section>

    <section class="section section--sand">
      <div class="container two">
        <div><span class="eyebrow">Customisation options</span><h2>Every detail, your decision</h2>
          <p class="lead">Neckline, sleeve, length, colour and embroidery — preview your choices as you book.</p>
          <ul class="opts"><li><b>Neckline</b> Round · V-neck · Square / boat</li><li><b>Sleeve</b> Sleeveless · Short · Three-quarter · Full</li><li><b>Length</b> Knee · Mid-calf · Ankle · Floor</li><li><b>Colour</b> 18-shade palette or match your own swatch</li><li><b>Finish</b> Lace, zari, embroidery and hem trims</li></ul>
        </div>
        <div class="necks">@for (n of necks; track n.l) { <figure><app-art [spec]="n.a" ratio="3 / 4" /><figcaption>{{ n.l }}</figcaption></figure> }</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="head center-head"><div><span class="eyebrow">How it works</span><h2>Six steps, zero shop visits</h2></div></div>
        <ol class="timeline">@for (s of steps; track s.t; let i = $index) { <li><span>{{ i + 1 }}</span><h4>{{ s.t }}</h4><p>{{ s.d }}</p></li> }</ol>
      </div>
    </section>

    <section class="section section--white">
      <div class="container two">
        <div><span class="eyebrow">Pricing</span><h2>Clear pricing, before you commit</h2><p class="lead">Your total is fabric plus making charge. Home measurement costs ৳500 and is deducted from your order total. All prices indicative in this preview.</p></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Garment</th><th class="num">Making charge</th><th>Fabric (approx.)</th><th>Time</th></tr></thead>
          <tbody>@for (r of pricing; track r[0]) { <tr><td class="strong">{{ r[0] }}</td><td class="num">{{ r[1] }}</td><td>{{ r[2] }}</td><td>{{ r[3] }}</td></tr> }</tbody>
        </table></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="head center-head"><div><span class="eyebrow">Reviews</span><h2>Fitted, and loved</h2></div></div>
        <div class="tgrid">@for (t of reviews; track t.name) { <blockquote><p>“{{ t.quote }}”</p><footer><b>{{ t.name }}</b> · {{ t.place }}</footer></blockquote> }</div>
        <p class="muted small center">Sample reviews for the design preview.</p>
      </div>
    </section>

    <section class="section section--white">
      <div class="container faq">
        <div><span class="eyebrow">FAQ</span><h2>Good questions</h2><a routerLink="/faq" class="link">All FAQs</a></div>
        <div class="acc">
          @for (f of faqs; track f.q; let i = $index) {
            <div class="item" [class.open]="open() === i"><button type="button" (click)="open.set(open() === i ? -1 : i)"><span>{{ f.q }}</span><app-icon name="chevron-down" [size]="18" /></button>@if (open() === i) { <p>{{ f.a }}</p> }</div>
          }
        </div>
      </div>
    </section>

    <section class="cta"><div class="container"><h2>Your perfect fit is one booking away.</h2><a routerLink="/book" class="btn btn--light btn--lg">Book home measurement</a></div></section>
  `,
  styles: [`
    :host { display: block; }
    em { font-style: italic; color: var(--champagne-deep); }
    .hero { background: #e9dfd0; padding-block: clamp(48px, 7vw, 96px); }
    .hero-in { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: clamp(32px, 6vw, 100px); align-items: center; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .hero h1 { font-size: clamp(2.4rem, 4.6vw, 4rem); }
    .facts { display: flex; gap: 28px; flex-wrap: wrap; margin-top: 40px; font-size: 13px; color: var(--ink-2); b { font-family: var(--font-display); font-weight: 400; font-size: 1.5rem; color: var(--ink); display: block; line-height: 1.2; } li { max-width: 150px; } }
    .hero-art { position: relative; margin-right: 14%; .in1 { position: absolute; width: 42%; right: -26%; bottom: 8%; border: 7px solid #e9dfd0; box-shadow: var(--shadow-m); } @media (max-width: 900px) { margin: 0 14% 0 0; max-width: 420px; } }
    .two { display: grid; grid-template-columns: 1fr 1.2fr; gap: clamp(32px, 6vw, 100px); align-items: start; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .points { display: grid; gap: 0; > div { display: grid; grid-template-columns: 32px 1fr; gap: 20px; padding: 24px 0; border-top: 1px solid var(--line); &:first-child { border-top: 0; padding-top: 0; } } app-icon { color: var(--champagne-deep); margin-top: 4px; } h4 { margin: 0 0 4px; } p { margin: 0; color: var(--ink-2); } }
    .head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 48px; gap: 24px; h2 { margin: 0; } &.center-head { justify-content: center; text-align: center; } }
    .dgrid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 20px; @media (max-width: 1100px) { grid-template-columns: repeat(3, 1fr); } @media (max-width: 600px) { grid-template-columns: repeat(2, 1fr); gap: 12px; } }
    .dcard { display: block; .id { display: block; margin-top: 12px; font-size: 10px; letter-spacing: .2em; color: var(--champagne-deep); } h4 { margin: 2px 0; font-size: 1.05rem; } p { margin: 0; font-size: 12.5px; color: var(--ink-3); } &:hover h4 { color: var(--champagne-deep); } }
    .fgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 28px 24px; @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); } } .fcard h4 { margin: 14px 0 2px; } .fcard p { margin: 0 0 4px; }
    .opts { margin-top: 28px; display: grid; gap: 0; li { padding: 13px 0; border-top: 1px solid var(--line-strong); font-size: 14.5px; color: var(--ink-2); b { display: inline-block; width: 100px; color: var(--ink); font-weight: 500; } } }
    .necks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; figcaption { margin-top: 10px; text-align: center; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-2); } figure { margin: 0; } }
    .timeline { display: grid; grid-template-columns: repeat(6, 1fr); gap: 24px; li { position: relative; padding-top: 44px; &::before { content: ''; position: absolute; top: 15px; left: 34px; right: -24px; height: 1px; background: var(--line-strong); } &:last-child::before { display: none; } span { position: absolute; top: 0; left: 0; width: 32px; height: 32px; border-radius: 50%; background: var(--charcoal); color: var(--ivory); display: grid; place-items: center; font-size: 13px; } h4 { font-size: 1.1rem; margin-bottom: 6px; } p { font-size: 13.5px; color: var(--ink-2); margin: 0; } } @media (max-width: 1000px) { grid-template-columns: repeat(2, 1fr); li::before { display: none; } } @media (max-width: 560px) { grid-template-columns: 1fr; } }
    .tgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-bottom: 24px; @media (max-width: 900px) { grid-template-columns: 1fr; } blockquote { margin: 0; padding: 32px; background: var(--white); border: 1px solid var(--line); p { font-family: var(--font-display); font-size: 1.2rem; line-height: 1.45; } footer { font-size: 13px; color: var(--ink-3); b { color: var(--ink); font-weight: 500; } } } }
    .faq { display: grid; grid-template-columns: 1fr 1.8fr; gap: clamp(32px, 6vw, 100px); @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .acc .item { border-top: 1px solid var(--line); &:last-child { border-bottom: 1px solid var(--line); } button { width: 100%; display: flex; justify-content: space-between; gap: 24px; align-items: center; padding: 22px 0; border: 0; background: transparent; text-align: left; font-family: var(--font-display); font-size: 1.2rem; } &.open app-icon { transform: rotate(180deg); } p { margin: 0 0 22px; color: var(--ink-2); max-width: 62ch; } }
    .cta { background: var(--charcoal); color: var(--ivory); text-align: center; padding-block: clamp(56px, 8vw, 100px); h2 { color: var(--ivory); margin-bottom: 32px; } }
  `],
})
export class CustomTailoringComponent {
  open = signal(0);
  designs = DESIGNS.slice(0, 6);
  fabrics = FABRICS;
  reviews = TESTIMONIALS.slice(0, 3);
  faqs = FAQS.slice(0, 5);
  a = {
    gown: { kind: 'gown', color: '#b98787', accent: '#d6be9c', variant: 2, bg: '#ece3d5' } as ArtSpec,
    tape: { kind: 'tape', color: '#f1e8d6', bg: '#e8dccb' } as ArtSpec,
  };
  necks = [0, 1, 2].map((v) => ({ l: ['Round', 'V-neck', 'Square'][v], a: { kind: 'kurti', color: '#b98787', variant: v, view: 'detail', bg: '#ece3d5' } as ArtSpec }));
  privacy = [
    { t: 'Verified women only', d: 'Every specialist is identity-verified and background-checked before she can be assigned to a home visit.' },
    { t: 'You approve every number', d: 'Measurements are shown to you on the form and only submitted once you approve them.' },
    { t: 'Your data stays private', d: 'Visible only to you, your assigned specialist for that task, and the team making your garment. Staff phone numbers are never shared.' },
    { t: 'Reusable forever', d: 'Save profiles such as Regular Fit or Special Occasion Fit, with full version history.' },
  ];
  steps = [
    { t: 'Choose a design', d: 'Gallery, reference photo or your own idea.' },
    { t: 'Pick fabric & details', d: 'Fabric, colour, neckline, sleeve and length.' },
    { t: 'Book a visit', d: 'Choose a date and time that suits you.' },
    { t: 'Get measured', d: 'About 25 minutes, approved on the spot.' },
    { t: 'We craft it', d: 'Cut, stitched and finished in our factory.' },
    { t: 'Delivered', d: 'Quality checked, packed and brought to you.' },
  ];
  pricing = [
    ['Kurti', '৳1,200 – ৳2,200', '৳1,100 – ৳2,000', '7–10 days'],
    ['Three piece', '৳2,400 – ৳4,200', '৳2,900 – ৳6,000', '10–14 days'],
    ['Dress', '৳2,800 – ৳5,500', '৳1,600 – ৳3,300', '10–14 days'],
    ['Gown / premium', '৳6,500 – ৳15,000', '৳9,000 – ৳22,000', '18–25 days'],
  ];
}
