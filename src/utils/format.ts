/** Prototype clock: all new records are dated on this day. */
export const TODAY = '2026-10-22';

export function mmdd(iso: string): string {
  return iso.slice(5, 7) + iso.slice(8, 10);
}

export const TODAY_MMDD = mmdd(TODAY);

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function nowIso(): string {
  const d = new Date();
  return `${TODAY}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatMMK(n: number): string {
  return `${Math.round(n).toLocaleString('en-US')} MMK`;
}

export function formatNumber(n: number, maxDigits = 2): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: maxDigits });
}

export function formatDate(iso: string | undefined): string {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${m}/${d}/${y}`;
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return '—';
  const time = iso.slice(11, 16);
  if (!time) return formatDate(iso);
  const [hStr, mStr] = time.split(':');
  const h = parseInt(hStr, 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${formatDate(iso)} ${h12}:${mStr} ${suffix}`;
}

export function formatRange(start: string, end: string, allLabel: string): string {
  if (!start && !end) return allLabel;
  return `${start ? formatDate(start) : '…'} – ${end ? formatDate(end) : '…'}`;
}

export function inRange(date: string, start: string, end: string): boolean {
  const d = date.slice(0, 10);
  if (start && d < start) return false;
  if (end && d > end) return false;
  return true;
}

export function matchesSearch(query: string, ...values: (string | number | undefined)[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return values.some((v) => v !== undefined && String(v).toLowerCase().includes(q));
}

function toUtc(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(iso: string, n: number): string {
  return new Date(toUtc(iso) + n * 86400000).toISOString().slice(0, 10);
}

export function daysInclusive(start: string, end: string): number {
  return Math.round((toUtc(end) - toUtc(start)) / 86400000) + 1;
}

export function monthRange(iso: string): {start: string;end: string;} {
  const [y, m] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { start: `${iso.slice(0, 8)}01`, end: `${iso.slice(0, 8)}${pad(last)}` };
}

/** "150 kg · 40 liter" — totals quantities that share a unit. */
export function qtyByUnit(items: {qty: number;unit: string;}[]): string {
  const map = new Map<string, number>();
  items.forEach((i) => map.set(i.unit, (map.get(i.unit) ?? 0) + i.qty));
  if (map.size === 0) return '0';
  return Array.from(map.entries()).
  map(([u, q]) => `${formatNumber(q)} ${u}`).
  join(' · ');
}