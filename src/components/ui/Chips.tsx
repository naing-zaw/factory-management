import React from 'react';

export interface ChipItem {
  id: string;
  label: string;
  count?: number;
}

interface ChipsProps {
  items: ChipItem[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}

export function Chips({ items, value, onChange, label }: ChipsProps) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex max-w-full items-center gap-2 overflow-x-auto px-1 pb-0.5">
      {items.map((c) => {
        const active = c.id === value;
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c.id)}
            className={`inline-flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${
            active ? 'border-brand/40 bg-brand-soft text-brand' : 'border-line bg-white text-slate-600 hover:bg-slate-50'}`
            }>
            
            {c.label}
            {c.count !== undefined && <span className="text-[12px] tabular-nums opacity-80">{c.count}</span>}
          </button>);

      })}
    </div>);

}