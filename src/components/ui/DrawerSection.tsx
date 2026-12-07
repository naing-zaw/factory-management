import React from 'react';

interface DrawerSectionProps {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}

export function DrawerSection({ title, aside, children }: DrawerSectionProps) {
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-subtle">{title}</h3>
        {aside && <div className="text-[12px] text-subtle">{aside}</div>}
      </div>
      {children}
    </section>);

}