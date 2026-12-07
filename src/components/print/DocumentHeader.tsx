import React from 'react';
import { useStore } from '../../contexts/StoreContext';
import { FactoryMark } from '../layout/FactoryMark';

interface DocumentHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
}

export function DocumentHeader({ title, subtitle }: DocumentHeaderProps) {
  const { data } = useStore();
  return (
    <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="flex items-start gap-3">
        <FactoryMark factory={data.factory} size={48} />
        <div>
          <div className="text-[17px] font-semibold text-ink">{data.factory.name}</div>
          <div className="mt-0.5 text-[12px] text-subtle">{data.factory.address}</div>
          <div className="text-[12px] tabular-nums text-subtle">{data.factory.phone}</div>
        </div>
      </div>
      <div className="text-left sm:text-right">
        <div className="text-[18px] font-semibold text-ink">{title}</div>
        {subtitle && <div className="mt-1 text-[12px] tabular-nums text-subtle">{subtitle}</div>}
      </div>
    </div>);

}