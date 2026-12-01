import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { fmtCompact } from '../pipes';

export const CHART_COLORS = ['#252525', '#d6be9c', '#b98787', '#8a8176', '#b89d74', '#cfc3ae'];

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return m * p;
}

// ── Line / area ──────────────────────────────────────────────
@Component({
  selector: 'app-line-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" (mouseleave)="hover.set(-1)" role="img" [attr.aria-label]="label()">
        @for (t of ticks(); track t.y) {
          <line [attr.x1]="L" [attr.x2]="W - R" [attr.y1]="t.y" [attr.y2]="t.y" stroke="#e3dacb" stroke-dasharray="2 4" />
          <text [attr.x]="L - 10" [attr.y]="t.y + 4" text-anchor="end" class="ax">{{ t.label }}</text>
        }
        <path [attr.d]="area()" [attr.fill]="color()" opacity=".1" />
        <path [attr.d]="line()" fill="none" [attr.stroke]="color()" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
        @for (p of pts(); track $index) {
          @if ($index % step() === 0) { <text [attr.x]="p.x" [attr.y]="H - 8" text-anchor="middle" class="ax">{{ p.label }}</text> }
          <rect [attr.x]="p.x - bw() / 2" [attr.y]="T" [attr.width]="bw()" [attr.height]="H - T - B" fill="transparent" (mouseenter)="hover.set($index)" />
        }
        @if (hover() >= 0) {
          <line [attr.x1]="pts()[hover()].x" [attr.x2]="pts()[hover()].x" [attr.y1]="T" [attr.y2]="H - B" stroke="#252525" stroke-opacity=".25" />
          <circle [attr.cx]="pts()[hover()].x" [attr.cy]="pts()[hover()].y" r="4.5" [attr.fill]="color()" stroke="#fff" stroke-width="2" />
        }
      </svg>
      @if (hover() >= 0) {
        <div class="tip" [style.left.%]="(pts()[hover()].x / W) * 100" [style.top.%]="(pts()[hover()].y / H) * 100">
          <b>{{ prefix() }}{{ pts()[hover()].label }}</b>
          <span>{{ money() ? '৳' : '' }}{{ pts()[hover()].value.toLocaleString('en-IN') }}</span>
        </div>
      }
    </div>
  `,
  styles: [`.wrap{position:relative}svg{width:100%;height:auto;display:block}.ax{font-size:11px;fill:#7d756b;font-family:var(--font-body)}.tip{position:absolute;transform:translate(-50%,-120%);background:var(--charcoal);color:var(--ivory);padding:7px 11px;font-size:12px;pointer-events:none;white-space:nowrap;display:grid;gap:1px}.tip b{font-weight:500;color:var(--champagne);font-size:11px;letter-spacing:.06em}`],
})
export class LineChartComponent {
  data = input.required<Array<{ label: string; value: number }>>();
  color = input('#252525');
  money = input(true);
  prefix = input('');
  label = input('Line chart');
  hover = signal(-1);
  w = input(760); h = input(280);
  get W(): number { return this.w(); } get H(): number { return this.h(); }
  readonly L = 52; readonly R = 14; readonly T = 14; readonly B = 30;
  max = computed(() => niceMax(Math.max(...this.data().map((d) => d.value))));
  bw = computed(() => (this.W - this.L - this.R) / Math.max(1, this.data().length));
  step = computed(() => Math.ceil(this.data().length / 10));
  pts = computed(() => {
    const d = this.data(); const m = this.max();
    return d.map((p, i) => ({ ...p, x: this.L + this.bw() * (i + 0.5), y: this.T + (1 - p.value / m) * (this.H - this.T - this.B) }));
  });
  ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => ({ y: this.T + (1 - f) * (this.H - this.T - this.B), label: (this.money() ? '৳' : '') + fmtCompact(this.max() * f) })));
  line = computed(() => this.pts().map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '));
  area = computed(() => { const p = this.pts(); return p.length ? `${this.line()} L${p[p.length - 1].x} ${this.H - this.B} L${p[0].x} ${this.H - this.B} Z` : ''; });
}

// ── Bar (grouped or stacked) ─────────────────────────────────
@Component({
  selector: 'app-bar-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" (mouseleave)="hover.set(-1)" role="img" [attr.aria-label]="label()">
        @for (t of ticks(); track t.y) {
          <line [attr.x1]="L" [attr.x2]="W - R" [attr.y1]="t.y" [attr.y2]="t.y" stroke="#e3dacb" stroke-dasharray="2 4" />
          <text [attr.x]="L - 10" [attr.y]="t.y + 4" text-anchor="end" class="ax">{{ t.label }}</text>
        }
        @for (g of groups(); track $index) {
          <rect [attr.x]="g.x" [attr.y]="T" [attr.width]="slot()" [attr.height]="H - T - B" [attr.fill]="hover() === $index ? '#252525' : 'transparent'" opacity=".04" (mouseenter)="hover.set($index)" />
          @for (b of g.bars; track $index) {
            <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" [attr.fill]="b.color" rx="1" />
          }
          <text [attr.x]="g.x + slot() / 2" [attr.y]="H - 9" text-anchor="middle" class="ax">{{ g.label }}</text>
        }
      </svg>
      @if (hover() >= 0) {
        <div class="tip" [style.left.%]="((groups()[hover()].x + slot() / 2) / W) * 100" [style.top.px]="10">
          <b>{{ groups()[hover()].label }}</b>
          @for (v of groups()[hover()].values; track $index) {
            <span><i [style.background]="colors()[$index]"></i>{{ series()[$index] }}: {{ money() ? '৳' : '' }}{{ v.toLocaleString('en-IN') }}</span>
          }
        </div>
      }
    </div>
    @if (series().length > 1) {
      <div class="legend">@for (s of series(); track s) { <span><i [style.background]="colors()[$index]"></i>{{ s }}</span> }</div>
    }
  `,
  styles: [`.wrap{position:relative}svg{width:100%;height:auto;display:block}.ax{font-size:11px;fill:#7d756b;font-family:var(--font-body)}.tip{position:absolute;transform:translateX(-50%);background:var(--charcoal);color:var(--ivory);padding:8px 12px;font-size:12px;pointer-events:none;white-space:nowrap;display:grid;gap:3px;z-index:2}.tip b{font-weight:500;color:var(--champagne);font-size:11px;letter-spacing:.06em}.tip span{display:flex;align-items:center;gap:7px}.tip i,.legend i{width:9px;height:9px;display:inline-block}.legend{display:flex;gap:20px;justify-content:center;margin-top:10px;font-size:12px;color:var(--ink-2)}.legend span{display:flex;align-items:center;gap:7px}`],
})
export class BarChartComponent {
  data = input.required<Array<{ label: string; values: number[] }>>();
  series = input<string[]>(['Value']);
  colors = input<string[]>(CHART_COLORS);
  stacked = input(false);
  money = input(true);
  label = input('Bar chart');
  hover = signal(-1);
  w = input(760); h = input(280);
  get W(): number { return this.w(); } get H(): number { return this.h(); }
  readonly L = 52; readonly R = 10; readonly T = 14; readonly B = 30;
  slot = computed(() => (this.W - this.L - this.R) / Math.max(1, this.data().length));
  max = computed(() => niceMax(Math.max(...this.data().map((d) => (this.stacked() ? d.values.reduce((a, b) => a + b, 0) : Math.max(...d.values))))));
  ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => ({ y: this.T + (1 - f) * (this.H - this.T - this.B), label: (this.money() ? '৳' : '') + fmtCompact(this.max() * f) })));
  groups = computed(() => {
    const ph = this.H - this.T - this.B; const m = this.max(); const s = this.slot(); const n = this.series().length;
    return this.data().map((d, i) => {
      const x = this.L + s * i;
      const bars: Array<{ x: number; y: number; w: number; h: number; color: string }> = [];
      if (this.stacked()) {
        let acc = 0; const w = Math.min(34, s * 0.6);
        d.values.forEach((v, k) => { const h = (v / m) * ph; acc += h; bars.push({ x: x + (s - w) / 2, y: this.T + ph - acc, w, h, color: this.colors()[k] }); });
      } else {
        const gw = Math.min(n * 22, s * 0.72); const w = gw / n;
        d.values.forEach((v, k) => { const h = (v / m) * ph; bars.push({ x: x + (s - gw) / 2 + k * w, y: this.T + ph - h, w: w - 2, h, color: this.colors()[k] }); });
      }
      return { x, label: d.label, values: d.values, bars };
    });
  });
}

// ── Donut ────────────────────────────────────────────────────
@Component({
  selector: 'app-donut',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d">
      <svg viewBox="0 0 120 120" role="img" [attr.aria-label]="label()">
        <circle cx="60" cy="60" r="44" fill="none" stroke="#efe8de" stroke-width="16" />
        @for (s of segs(); track $index) {
          <circle cx="60" cy="60" r="44" fill="none" [attr.stroke]="s.color" stroke-width="16" [attr.stroke-dasharray]="s.dash" [attr.stroke-dashoffset]="s.off" transform="rotate(-90 60 60)" (mouseenter)="hover.set($index)" (mouseleave)="hover.set(-1)" [attr.opacity]="hover() < 0 || hover() === $index ? 1 : .35" />
        }
        <text x="60" y="58" text-anchor="middle" class="big">{{ hover() >= 0 ? segs()[hover()].pct + '%' : center() }}</text>
        <text x="60" y="73" text-anchor="middle" class="sm">{{ hover() >= 0 ? data()[hover()].label : sub() }}</text>
      </svg>
      <ul>
        @for (d of data(); track d.label) { <li (mouseenter)="hover.set($index)" (mouseleave)="hover.set(-1)"><i [style.background]="d.color"></i><span>{{ d.label }}</span><b>{{ money() ? '৳' + short(d.value) : d.value }}</b></li> }
      </ul>
    </div>
  `,
  styles: [`.d{display:grid;grid-template-columns:150px 1fr;gap:24px;align-items:center}svg{width:100%}.big{font-family:var(--font-display);font-size:17px;fill:#252525}.sm{font-size:6.5px;fill:#7d756b;letter-spacing:.08em;text-transform:uppercase}ul{display:grid;gap:10px;font-size:13px}li{display:grid;grid-template-columns:10px 1fr auto;gap:10px;align-items:center;cursor:default}li i{width:10px;height:10px}li b{font-weight:500;font-variant-numeric:tabular-nums}@media(max-width:520px){.d{grid-template-columns:1fr}svg{max-width:180px;margin:auto}}`],
})
export class DonutComponent {
  data = input.required<Array<{ label: string; value: number; color: string }>>();
  center = input('');
  sub = input('');
  money = input(false);
  label = input('Donut chart');
  hover = signal(-1);
  short = fmtCompact;
  segs = computed(() => {
    const total = this.data().reduce((s, d) => s + d.value, 0) || 1; const C = 2 * Math.PI * 44; let acc = 0;
    return this.data().map((d) => { const len = (d.value / total) * C; const seg = { color: d.color, dash: `${Math.max(0, len - 1.5)} ${C}`, off: -acc, pct: Math.round((d.value / total) * 100) }; acc += len; return seg; });
  });
}
