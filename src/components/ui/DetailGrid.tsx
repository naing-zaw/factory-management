import React from 'react';

interface DetailItem {
  label: string;
  value: React.ReactNode;
  numeric?: boolean;
}

export function DetailGrid({ items }: {items: DetailItem[];}) {
  return (
    <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-2">
      {items.map((item) =>
      <div key={item.label} className="bg-white px-3.5 py-2.5">
          <dt className="text-[12px] text-subtle">{item.label}</dt>
          <dd className={`mt-0.5 text-sm font-medium text-ink ${item.numeric ? 'tabular-nums' : ''}`}>{item.value}</dd>
        </div>
      )}
    </dl>);

}