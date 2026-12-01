import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { POLICIES } from '../../core/data/catalog.data';
import { INFO_STYLES } from './info.styles';

@Component({
  selector: 'app-policy',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (p(); as p) {
      <section class="hero"><div class="container"><span class="eyebrow">Policy</span><h1>{{ p.title }}</h1><p class="lead">Last updated {{ p.updated }}</p></div></section>
      <div class="container body"><div class="prose" style="margin-inline:auto">@for (s of p.sections; track s.h) { <h2>{{ s.h }}</h2><p>{{ s.p }}</p> }<p class="demo-note" style="margin-top:36px">Sample policy text for the design preview. Final wording to be reviewed by Dola Fashion and legal counsel.</p></div></div>
    } @else { <section class="hero"><div class="container"><h1>Page not found</h1></div></section> }`,
  styles: [INFO_STYLES],
})
export class PolicyComponent {
  private key = toSignal(inject(ActivatedRoute).data.pipe(map((d) => d['policy'] as string)));
  p = computed(() => POLICIES[this.key() ?? '']);
}
