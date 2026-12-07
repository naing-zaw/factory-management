import React from 'react';
import { useStore } from '../../contexts/StoreContext';
import { useSystemActions } from '../../hooks/useSystemActions';
import type { Language } from '../../types/store';

const OPTIONS: {id: Language;label: string;className: string;}[] = [
{ id: 'en', label: 'EN', className: '' },
{ id: 'my', label: 'မြန်မာ', className: 'font-myanmar' }];


export function LanguageToggle() {
  const { data } = useStore();
  const { setLanguage } = useSystemActions();
  return (
    <div className="flex h-8 items-center rounded-lg border border-line bg-white p-0.5 text-[12px] font-medium" role="group" aria-label="Language">
      {OPTIONS.map((o) => {
        const active = data.language === o.id;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            lang={o.id}
            onClick={() => setLanguage(o.id)}
            className={`h-full rounded-md px-2.5 transition-colors ${o.className} ${active ? 'bg-brand-soft text-brand' : 'text-subtle hover:text-ink'}`}>
            
            {o.label}
          </button>);

      })}
    </div>);

}