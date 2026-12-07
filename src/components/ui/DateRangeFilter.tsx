import React from 'react';
import { useT } from '../../hooks/useT';

interface DateRangeFilterProps {
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
}

const dateInput =
'h-9 rounded-lg border border-line bg-white px-2.5 text-sm tabular-nums text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15';

export function DateRangeFilter({ start, end, onChange }: DateRangeFilterProps) {
  const t = useT();
  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
      <label className="flex items-center justify-between gap-2 text-[13px] font-medium text-subtle sm:justify-start">
        {t('Start Date')}
        <input type="date" value={start} max={end || undefined} onChange={(e) => onChange(e.target.value, end)} className={`${dateInput} min-w-0 flex-1 sm:flex-none`} />
      </label>
      <label className="flex items-center justify-between gap-2 text-[13px] font-medium text-subtle sm:justify-start">
        {t('End Date')}
        <input type="date" value={end} min={start || undefined} onChange={(e) => onChange(start, e.target.value)} className={`${dateInput} min-w-0 flex-1 sm:flex-none`} />
      </label>
      {(start || end) &&
      <button type="button" onClick={() => onChange('', '')} className="text-[13px] font-medium text-brand hover:underline">
          {t('Clear dates')}
        </button>
      }
    </div>);

}