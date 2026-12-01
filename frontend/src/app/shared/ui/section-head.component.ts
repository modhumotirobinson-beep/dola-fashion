import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-section-head',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="head" [class.center]="center()">
      <div>
        @if (eyebrow()) { <span class="eyebrow">{{ eyebrow() }}</span> }
        <h2>{{ title() }}</h2>
        @if (sub()) { <p class="lead">{{ sub() }}</p> }
      </div>
      @if (link()) { <a class="link" [routerLink]="link()">{{ linkLabel() }}</a> }
    </div>
  `,
  styles: [
    `
      .head { display: flex; align-items: flex-end; justify-content: space-between; gap: 32px; margin-bottom: clamp(32px, 4vw, 56px); }
      .head.center { flex-direction: column; align-items: center; text-align: center; }
      .head.center .lead { margin-inline: auto; }
      h2 { margin: 0 0 14px; }
      .lead { margin: 0; }
      @media (max-width: 700px) { .head:not(.center) { flex-direction: column; align-items: flex-start; gap: 20px; } }
    `,
  ],
})
export class SectionHeadComponent {
  eyebrow = input('');
  title = input.required<string>();
  sub = input('');
  link = input('');
  linkLabel = input('View all');
  center = input(false);
}
