import React from 'react';
import { useT } from '../../hooks/useT';

const SLATE = 'bg-slate-100 text-slate-700 ring-slate-200';
const BLUE = 'bg-blue-50 text-blue-700 ring-blue-200';
const AMBER = 'bg-amber-50 text-amber-800 ring-amber-200';
const GREEN = 'bg-green-50 text-green-700 ring-green-200';
const RED = 'bg-red-50 text-red-700 ring-red-200';
const INDIGO = 'bg-indigo-50 text-indigo-700 ring-indigo-200';
const TEAL = 'bg-teal-50 text-teal-700 ring-teal-200';
const VIOLET = 'bg-violet-50 text-violet-700 ring-violet-200';

const STYLES: Record<string, string> = {
  planned: SLATE,
  'in progress': BLUE,
  'qc hold': AMBER,
  passed: GREEN,
  pass: GREEN,
  failed: RED,
  fail: RED,
  cancelled: SLATE,
  draft: SLATE,
  confirmed: INDIGO,
  packed: TEAL,
  invoiced: VIOLET,
  unpaid: AMBER,
  partial: BLUE,
  paid: GREEN,
  'low stock': AMBER,
  'out of stock': RED,
  'in stock': GREEN,
  active: GREEN,
  disabled: SLATE,
  'raw material': SLATE,
  'qc failed': RED
};

export function StatusPill({ status }: {status: string;}) {
  const t = useT();
  const style = STYLES[status.toLowerCase()] ?? SLATE;
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[12px] font-medium ring-1 ring-inset ${style}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {t(status)}
    </span>);

}