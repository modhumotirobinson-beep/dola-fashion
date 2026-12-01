import { Pipe, PipeTransform } from '@angular/core';

export const fmtBdt = (n: number | null | undefined): string => '৳' + Math.round(n ?? 0).toLocaleString('en-IN');
export const fmtCompact = (n: number): string => {
  const a = Math.abs(n);
  if (a >= 1e7) return (n / 1e7).toFixed(1).replace(/\.0$/, '') + 'Cr';
  if (a >= 1e5) return (n / 1e5).toFixed(1).replace(/\.0$/, '') + 'L';
  if (a >= 1e3) return Math.round(n / 1e3) + 'K';
  return String(Math.round(n));
};

@Pipe({ name: 'bdt', standalone: true })
export class BdtPipe implements PipeTransform {
  transform(v: number | null | undefined): string {
    return fmtBdt(v);
  }
}

@Pipe({ name: 'ago', standalone: true })
export class AgoPipe implements PipeTransform {
  transform(ts: number): string {
    const m = Math.max(1, Math.round((Date.now() - ts) / 60000));
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} hr ago`;
    return `${Math.round(h / 24)} d ago`;
  }
}
