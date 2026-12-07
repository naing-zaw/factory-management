import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import { navGroups } from '../../data/navigation';
import { useStore } from '../../contexts/StoreContext';
import { useSystemActions } from '../../hooks/useSystemActions';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { FactoryMark } from './FactoryMark';
import { LanguageToggle } from './LanguageToggle';

export function TopBar({ onMenu }: {onMenu: () => void;}) {
  const { data, currentUser } = useStore();
  const { logout } = useSystemActions();
  const t = useT();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const module = navGroups.flatMap((g) => g.items).find((i) => pathname.startsWith(i.path));
  const label = module?.label ?? (pathname.startsWith('/trace') ? 'Traceability' : 'Dashboard');

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-white px-3 print:hidden sm:px-6 lg:grid lg:grid-cols-3 lg:gap-0 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 lg:gap-2">
        <button
          type="button"
          onClick={onMenu}
          aria-label={t('Open menu')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 lg:hidden">
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="flex min-w-0 items-center gap-2 text-sm max-lg:hidden">
          <span className="text-subtle">Northmill</span>
          <span className="text-slate-300">/</span>
          <span className="truncate font-medium text-ink">{t(label)}</span>
        </div>
        <div className="min-w-0 lg:hidden">
          <div className="truncate text-sm font-semibold text-ink">{t(label)}</div>
          <div className="truncate text-[12px] text-subtle">{data.factory.name}</div>
        </div>
      </div>

      <div className="hidden min-w-0 items-center justify-center gap-2.5 lg:flex">
        <FactoryMark factory={data.factory} size={26} />
        <span className="truncate text-sm font-semibold text-ink">{data.factory.name}</span>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-4">
        <LanguageToggle />
        <span className="hidden max-w-[140px] truncate text-sm font-medium text-ink sm:inline">{currentUser?.name}</span>
        <Button variant="secondary" size="sm" icon={LogOut} aria-label={t('Logout')} onClick={handleLogout}>
          <span className="hidden sm:inline">{t('Logout')}</span>
        </Button>
      </div>
    </header>);

}