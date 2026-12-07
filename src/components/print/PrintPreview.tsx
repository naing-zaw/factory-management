import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { DocumentHeader } from './DocumentHeader';
import { TODAY, formatDate } from '../../utils/format';

interface PrintPreviewProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}

/** A4 print preview. While open, printing shows only this document. */
export function PrintPreview({ open, onClose, title, subtitle, children }: PrintPreviewProps) {
  const t = useT();

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('print-mode');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('print-mode');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="print-portal fixed inset-0 z-[60] overflow-y-auto bg-slate-900/50" role="dialog" aria-modal="true" aria-label={title}>
      <div className="print-toolbar sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-3 py-2 sm:h-14 sm:px-6">
        <div className="min-w-0 text-sm font-semibold text-ink">
          {t('Print preview')} <span className="font-normal text-subtle">· {title}</span>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={X} onClick={onClose}>
            {t('Close')}
          </Button>
          <Button icon={Printer} onClick={() => window.print()}>
            {t('Print')}
          </Button>
        </div>
      </div>
      <div className="print-page mx-auto my-4 flex w-[min(100%-1.5rem,794px)] flex-col bg-white px-4 py-6 text-ink shadow-xl sm:my-8 sm:min-h-[1123px] sm:px-14 sm:py-12">
        <DocumentHeader title={title} subtitle={subtitle} />
        <div className="mt-8 flex-1 space-y-6">{children}</div>
        <footer className="mt-10 flex flex-col gap-1 border-t border-line pt-3 text-[11px] text-subtle sm:flex-row sm:items-center sm:justify-between">
          <span>{t('Software by Northmill')}</span>
          <span className="tabular-nums">{t('Printed {date}', { date: formatDate(TODAY) })}</span>
        </footer>
      </div>
    </div>,
    document.body
  );
}