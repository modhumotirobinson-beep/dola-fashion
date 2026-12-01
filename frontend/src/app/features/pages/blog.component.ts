import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { BLOG } from '../../core/data/catalog.data';
import { ArtComponent } from '../../shared/ui/art.component';
import { INFO_STYLES } from './info.styles';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [RouterLink, DatePipe, ArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero"><div class="container"><span class="eyebrow">Journal</span><h1>Fashion tips &amp; fit guides</h1><p class="lead">Practical advice from our designers and measurement specialists.</p></div></section>
    <div class="container body"><div class="grid">
      @for (b of posts; track b.slug) { <a class="post" [routerLink]="['/blog', b.slug]"><app-art [spec]="b.art" ratio="4 / 3" /><span class="eyebrow">{{ b.cat }} · {{ b.read }} min</span><h3>{{ b.title }}</h3><p>{{ b.excerpt }}</p><small>{{ b.date | date: 'd MMM y' }}</small></a> }
    </div></div>`,
  styles: [INFO_STYLES, `.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px 28px; @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); } @media (max-width: 560px) { grid-template-columns: 1fr; } } .post { display: block; .eyebrow { display: block; margin: 18px 0 6px; } h3 { font-size: 1.4rem; margin-bottom: 8px; } p { color: var(--ink-2); font-size: 14px; margin: 0 0 8px; } small { color: var(--ink-3); } &:hover h3 { color: var(--champagne-deep); } }`],
})
export class BlogComponent { posts = BLOG; }

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [RouterLink, DatePipe, ArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (post(); as b) {
      <section class="hero"><div class="container"><span class="eyebrow">{{ b.cat }} · {{ b.read }} min read</span><h1 style="max-width:20ch">{{ b.title }}</h1><p class="lead">{{ b.date | date: 'd MMMM y' }}</p></div></section>
      <div class="container body"><div class="prose" style="margin-inline:auto"><app-art [spec]="b.art" ratio="16 / 9" style="margin-bottom:32px" />@for (p of b.body; track $index) { <p>{{ p }}</p> }<a routerLink="/blog" class="link" style="margin-top:24px;display:inline-block">All articles</a></div></div>
    } @else { <section class="hero"><div class="container"><h1>Article not found</h1><a routerLink="/blog" class="link">Back to journal</a></div></section> }`,
  styles: [INFO_STYLES],
})
export class BlogPostComponent {
  private slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((m) => m.get('slug'))));
  post = computed(() => BLOG.find((b) => b.slug === this.slug()));
}
