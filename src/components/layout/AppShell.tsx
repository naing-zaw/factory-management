import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { navGroups } from '../../data/navigation';
import { useStore } from '../../contexts/StoreContext';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { NoAccess } from './NoAccess';

export function AppShell() {
  const { currentUser } = useStore();
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = navOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [navOpen]);

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const close = () => {
      if (wide.matches) setNavOpen(false);
    };
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, []);

  if (!currentUser) return <Navigate to="/login" replace />;

  const item = navGroups.flatMap((g) => g.items).find((i) => pathname.startsWith(i.path));
  const denied = !!item && !item.roles.includes(currentUser.role);

  return (
    <div className="flex min-h-screen w-full bg-canvas">
      <Sidebar user={currentUser} mobileOpen={navOpen} onClose={() => setNavOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenu={() => setNavOpen(true)} />
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">{denied && item ? <NoAccess module={item.label} role={currentUser.role} /> : <Outlet />}</main>
      </div>
    </div>);

}