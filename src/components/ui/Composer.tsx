import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from './Button';
import { InlineError } from './InlineError';
import { useT } from '../../hooks/useT';

interface ComposerProps {
  title: string;
  hint?: React.ReactNode;
  submitLabel?: string;
  error?: string | null;
  onSubmit: () => void;
  children: React.ReactNode;
}

export function Composer({ title, hint, submitLabel, error, onSubmit, children }: ComposerProps) {
  const t = useT();
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="rounded-[14px] border border-line bg-white p-5 print:hidden">
      
      <div className="mb-3 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {hint && <p className="text-[12px] text-subtle">{hint}</p>}
      </div>
      <div className="composer-fields flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        {children}
        <Button type="submit" icon={Plus}>
          {submitLabel ?? t('Add')}
        </Button>
      </div>
      {error &&
      <div className="mt-3">
          <InlineError>{error}</InlineError>
        </div>
      }
    </form>);

}