import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Functional icon set only (no decorative icons). 24×24, 1.5 stroke. */
const PATHS: Record<string, string> = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2',
  bag: 'M5 8h14l-1 12H6L5 8zm4 0V6a3 3 0 0 1 6 0v2',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8c0-3.3 3.1-6 7-6s7 2.7 7 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevron: 'M9 6l6 6-6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-left': 'M15 6l-6 6 6 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  calendar: 'M5 6h14v14H5V6zm0 5h14M9 4v4m6-4v4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-14v5l3 2',
  pin: 'M12 21s6-5.6 6-11a6 6 0 0 0-12 0c0 5.4 6 11 6 11zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  phone: 'M6 4h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2L15 12.5l4 1.5v3a2 2 0 0 1-2 2A13 13 0 0 1 4 6a2 2 0 0 1 2-2z',
  mail: 'M4 6h16v12H4V6zm0 1 8 6 8-6',
  filter: 'M4 6h16M7 12h10M10 18h4',
  grid: 'M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  play: 'M8 5.5v13l11-6.5-11-6.5z',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8L12 3.5z',
  truck: 'M3 6h11v10H3V6zm11 4h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  scissors: 'M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zm0 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 7l12 11M8 17 20 6',
  ruler: 'M3 16 16 3l5 5L8 21l-5-5zm4-1 2 2m1-5 2 2m1-5 2 2',
  home: 'M4 11l8-7 8 7v9H4v-9zm5 9v-6h6v6',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2zm4 4a2 2 0 0 0 4 0',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7-3a7 7 0 0 0-.1-1.3l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2.2-1.3L14 3h-4l-.4 2.5a7 7 0 0 0-2.2 1.3l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .9.1 1.3l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2.2 1.3L10 21h4l.4-2.5a7 7 0 0 0 2.2-1.3l2.3 1 2-3.4-2-1.5c.1-.4.1-.9.1-1.3z',
  chart: 'M4 20V10m6 10V4m6 16v-7m4 7H2',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5V8zm0 0 9 5 9-5m-9 5v8',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6 9c0-3 2.7-5 6-5s6 2 6 5m1-9.5a3 3 0 1 0 0-6m3 10.5c2 .4 3 1.6 3 3.5',
  tag: 'M3 12V4h8l10 10-8 8L3 12zm5-5h.01',
  wallet: 'M4 7h15v12H4V7zm0 0V5h12m2 8h2',
  layers: 'M12 3 3 8l9 5 9-5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  logout: 'M10 5H5v14h5m4-4 4-3-4-3m4 3H9',
  download: 'M12 4v11m-4-4 4 4 4-4M5 20h14',
  upload: 'M12 16V5m-4 4 4-4 4 4M5 20h14',
  edit: 'M4 20h4L19 9l-4-4L4 16v4zm9-13 4 4',
  trash: 'M5 7h14M10 7V4h4v3m-8 0 1 13h10l1-13',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zm-3 9 2.2 2.2L15.5 10',
  lock: 'M6 11h12v9H6v-9zm2 0V8a4 4 0 0 1 8 0v3',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-10v6m0-9v.01',
  whatsapp: 'M4 20l1.3-4.2A8 8 0 1 1 8.4 19L4 20zm5-11c0 3.5 3 6.5 6.5 6.5l1.5-1.5-2.5-1-1 1c-1-.4-2-1.4-2.5-2.5l1-1-1-2.5L9 9z',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm5-2.2v.01',
  facebook: 'M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  swap: 'M7 4 3 8l4 4M3 8h14m0 4 4 4-4 4m4-4H7',
  camera: 'M4 8h4l1.5-2h5L16 8h4v11H4V8zm8 8.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  file: 'M7 3h7l5 5v13H7V3zm7 0v5h5',
  key: 'M14 10a4 4 0 1 0-3.5 4L21 14v3h-3v3h-3v-3l-4.5-3',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z',
};

@Component({
  selector: 'app-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg
    [attr.width]="size()"
    [attr.height]="size()"
    viewBox="0 0 24 24"
    [attr.fill]="filled() ? 'currentColor' : 'none'"
    stroke="currentColor"
    [attr.stroke-width]="stroke()"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path [attr.d]="d()" />
  </svg>`,
  styles: [':host{display:inline-flex;flex:none;line-height:0}'],
})
export class IconComponent {
  name = input.required<string>();
  size = input(20);
  stroke = input(1.5);
  filled = input(false);
  d = computed(() => PATHS[this.name()] ?? '');
}
