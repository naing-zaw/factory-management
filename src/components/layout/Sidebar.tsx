import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { navGroups } from '../../data/navigation';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import type { User } from '../../types/store';
import { FactoryMark } from './FactoryMark';

export function Sidebar({ user, mobileOpen, onClose }: {user: User;mobileOpen: boolean;onClose: () => void;}) {
  const { data } = useStore();
  const t = useT();
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  const groups = navGroups.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(user.role)) })).filter((g) => g.items.length > 0);
  const shown = isDesktop || mobileOpen;

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(wide.matches);
    wide.addEventListener('change', sync);
    return () => wide.removeEventListener('change', sync);
  }, []);

  return (
    <>
      {mobileOpen &&
      <button type="button" aria-label={t('Close')} className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={onClose} />
      }
      <aside aria-hidden={shown ? undefined : true} {...(shown ? {} : { inert: '' })} className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[min(280px,86vw)] shrink-0 flex-col bg-navy transition-transform duration-200 print:hidden lg:sticky lg:z-auto lg:w-[248px] lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-16 items-center gap-3 px-5">
        <FactoryMark factory={data.factory} size={32} />
        <div className="leading-tight">
          <div className="text-[15px] font-semibold text-white">Northmill</div>
          <div className="text-[12px] text-navtext/70">{t('Factory Management')}</div>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {groups.map((group) =>
        <div key={group.label}>
            <div className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7D8BA3]">{t(group.label)}</div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.path}>
                    <NavLink
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                    `flex h-9 items-center gap-3 rounded-full px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
                    isActive ? 'bg-brand-soft font-medium text-brand' : 'text-navtext hover:bg-white/5 hover:text-white'}`

                    }>
                    
                      <Icon size={18} aria-hidden="true" className="shrink-0" />
                      <span className="truncate">{t(item.label)}</span>
                    </NavLink>
                  </li>);

            })}
            </ul>
          </div>
        )}
      </nav>

      <div className="flex items-center gap-3 border-t border-white/10 px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">{user.name.charAt(0).toUpperCase()}</div>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-medium text-white">{user.name}</div>
          <div className="truncate text-[12px] text-navtext/70">{t(user.role)}</div>
        </div>
      </div>
    </aside>
    </>);

}