import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { useT } from '../../hooks/useT';
import { formatMMK } from '../../utils/format';
import { pctChange } from '../../utils/finance';

interface PeriodComparisonProps {
  current: number;
  previous: number | null;
  higherIsBetter: boolean;
}

export function PeriodComparison({ current, previous, higherIsBetter }: PeriodComparisonProps) {
  const t = useT();
  if (previous === null) return <span>{t('Choose both dates to compare periods')}</span>;
  const pct = pctChange(current, previous);
  const same = current === previous;
  const up = current > previous;
  const good = same ? null : up === higherIsBetter;
  const color = good === null ? 'text-subtle' : good ? 'text-green-700' : 'text-red-700';
  const Icon = same ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${color}`}>
        <Icon size={14} aria-hidden="true" />
        {pct === null ? same ? '0%' : t('new') : `${Math.abs(pct).toFixed(1)}%`}
      </span>
      <span>{t('vs previous period ({amount})', { amount: formatMMK(previous) })}</span>
    </span>);

}