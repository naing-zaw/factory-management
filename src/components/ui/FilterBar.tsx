import React from 'react';
import { Search } from 'lucide-react';
import { useT } from '../../hooks/useT';

interface FilterBarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
  trailing?: React.ReactNode;
}

export function FilterBar({ search, onSearchChange, searchPlaceholder, children, trailing }: FilterBarProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-3 print:hidden sm:flex-row sm:flex-wrap sm:items-center">
      {onSearchChange &&
      <label className="relative block w-full sm:w-[280px]">
          <span className="sr-only">{t('Search')}</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder ?? t('Search')}
          className="h-9 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15" />
        
        </label>
      }
      {children}
      {trailing && <div className="flex items-center gap-2 sm:ml-auto">{trailing}</div>}
    </div>);

}