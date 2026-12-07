import React from 'react';
import { useT } from '../../hooks/useT';
import { formatMMK } from '../../utils/format';
import type { ProductSales } from '../../utils/finance';

interface RevenueBarsProps {
  rows: ProductSales[];
  onSelect: (productId: string) => void;
}

export function RevenueBars({ rows, onSelect }: RevenueBarsProps) {
  const t = useT();
  const max = Math.max(0, ...rows.map((r) => r.revenue));
  if (rows.length === 0) {
    return <p className="rounded-[10px] border border-line py-8 text-center text-sm text-subtle">{t('No records match these filters')}</p>;
  }
  return (
    <ul className="space-y-3">
      {rows.map((r) =>
      <li key={r.productId}>
          <button type="button" onClick={() => onSelect(r.productId)} className="group w-full text-left focus-visible:outline-none">
            <div className="mb-1 text-[13px] font-medium text-ink group-hover:text-brand group-focus-visible:text-brand">{r.name}</div>
            <div className="flex items-center gap-3">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand" style={{ width: `${max ? r.revenue / max * 100 : 0}%` }} />
              </div>
              <span className="w-[108px] shrink-0 text-right text-[13px] font-medium tabular-nums text-ink sm:w-[120px]">{formatMMK(r.revenue)}</span>
            </div>
          </button>
        </li>
      )}
    </ul>);

}