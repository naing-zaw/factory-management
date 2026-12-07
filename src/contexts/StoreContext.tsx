import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { seedData } from '../data/seed';
import { isStoreData } from '../utils/activity';
import type { StoreData, User } from '../types/store';

const STORE_KEY = 'northmill-store-v2';
const SESSION_KEY = 'northmill-session-v2';

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadStore(): StoreData {
  const parsed = readJson(STORE_KEY);
  if (!isStoreData(parsed)) return seedData;
  return { ...parsed, language: parsed.language === 'my' ? 'my' : 'en' };
}

function loadSession(data: StoreData): string | null {
  const id = localStorage.getItem(SESSION_KEY);
  const user = data.users.find((u) => u.id === id);
  return user && user.status === 'Active' ? user.id : null;
}

interface StoreContextValue {
  data: StoreData;
  setData: React.Dispatch<React.SetStateAction<StoreData>>;
  currentUser: User | null;
  setCurrentUserId: (id: string | null) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: {children: React.ReactNode;}) {
  const [data, setData] = useState<StoreData>(loadStore);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadSession(loadStore()));
  const currentUser = useMemo(() => data.users.find((u) => u.id === currentUserId && u.status === 'Active') ?? null, [data.users, currentUserId]);
  const value = useMemo(() => ({ data, setData, currentUser, setCurrentUserId }), [data, currentUser]);

  useEffect(() => {
    document.documentElement.lang = data.language === 'my' ? 'my' : 'en';
  }, [data.language]);

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (currentUserId && data.users.some((u) => u.id === currentUserId && u.status === 'Active')) localStorage.setItem(SESSION_KEY, currentUserId);
    else localStorage.removeItem(SESSION_KEY);
  }, [currentUserId, data.users]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}