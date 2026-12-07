import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldOff, ArrowLeft } from 'lucide-react';
import { useT } from '../../hooks/useT';
import type { Role } from '../../types/store';

export function NoAccess({ module, role }: {module: string;role: Role;}) {
  const t = useT();
  return (
    <div className="mx-auto mt-16 max-w-[460px] rounded-[14px] border border-line bg-white p-8 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-slate-600">
        <ShieldOff size={20} aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-[18px] font-semibold text-ink">{t('No access')}</h1>
      <p className="mt-1.5 text-sm text-subtle">{t('Your role ({role}) cannot open {module}.', { role: t(role), module: t(module) })}</p>
      <Link
        to="/dashboard"
        className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-3.5 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
        
        <ArrowLeft size={16} aria-hidden="true" />
        {t('Back to Dashboard')}
      </Link>
    </div>);

}