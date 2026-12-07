import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
}

export function Tabs({ items, value, onChange }: TabsProps) {
  return (
    <div role="tablist" className="-mx-1 flex gap-5 overflow-x-auto border-b border-line px-1 print:hidden">
      {items.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`-mb-px inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:text-brand ${
            active ? 'border-brand text-brand' : 'border-transparent text-subtle hover:text-ink'}`
            }>
            
            {t.label}
            {t.count !== undefined &&
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
              active ? 'bg-brand-soft text-brand' : 'bg-slate-100 text-slate-600'}`
              }>
              
                {t.count}
              </span>
            }
          </button>);

      })}
    </div>);

}