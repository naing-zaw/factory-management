import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useSystemActions } from '../hooks/useSystemActions';
import { useT } from '../hooks/useT';
import { prototypeAccounts } from '../data/options';
import { FactoryMark } from '../components/layout/FactoryMark';
import { LanguageToggle } from '../components/layout/LanguageToggle';
import { TextField } from '../components/ui/TextField';
import { Button } from '../components/ui/Button';
import { InlineError } from '../components/ui/InlineError';

type LoginError = 'Please enter username and password' | 'Username or password is incorrect' | 'This account is disabled. Ask a Super Admin to enable it.';

export function LoginPage() {
  const { data } = useStore();
  const { login } = useSystemActions();
  const t = useT();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<LoginError | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter username and password');
      return;
    }
    const result = login(username.trim(), password);
    if (result === 'invalid') setError('Username or password is incorrect');else
    if (result === 'disabled') setError('This account is disabled. Ask a Super Admin to enable it.');else
    navigate('/dashboard');
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-brand p-4 sm:p-6">
      <div className="w-full max-w-[420px] rounded-[20px] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.5)] sm:p-8">
        <div className="flex items-start justify-between">
          <FactoryMark factory={data.factory} size={44} />
          <LanguageToggle />
        </div>
        <h1 className="mt-5 text-[22px] font-semibold leading-8 tracking-tight text-ink">{t('Northmill Factory Management & CRM')}</h1>
        <span className="mt-3 inline-flex h-6 items-center gap-1.5 rounded-full bg-[#F1F5F9] px-2.5 text-[12px] font-medium text-ink">
          <Building2 size={13} aria-hidden="true" />
          {data.factory.name}
        </span>
        <p className="mt-3 text-sm text-subtle">{t('Production, inventory, quality and customer operations')}</p>

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
          <TextField
            label={t('Username')}
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError(null);
            }} />
          
          <TextField
            label={t('Password')}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }} />
          
          {error && <InlineError>{t(error)}</InlineError>}
          <Button type="submit" className="w-full">
            {t('Sign in')}
          </Button>
        </form>

        <div className="mt-6 border-t border-line pt-4">
          <p className="text-[12px] font-medium text-subtle">{t('Prototype access')}</p>
          <p className="mt-1 text-[12px] leading-5 text-subtle">{prototypeAccounts.map((a) => `${a.username} / ${a.password}`).join(' · ')}</p>
        </div>
      </div>
    </main>);

}