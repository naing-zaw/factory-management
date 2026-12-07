import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useT } from '../../hooks/useT';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  meta?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Drawer({ open, onClose, title, eyebrow, meta, footer, children }: DrawerProps) {
  const t = useT();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open &&
      <>
          <motion.div
          key="overlay"
          className="fixed inset-0 z-40 bg-slate-900/20 print:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose} />
        
          <motion.aside
          key="panel"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 flex h-full w-full flex-col bg-white shadow-[0_0_40px_-12px_rgba(15,23,42,0.25)] print:hidden sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[min(520px,100%)] sm:border-l sm:border-line"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'tween', duration: 0.2, ease: 'easeOut' }}>
          
            <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div className="min-w-0">
                {eyebrow && <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-subtle">{eyebrow}</p>}
                <h2 className="mt-0.5 truncate text-[17px] font-semibold text-ink">{title}</h2>
                {meta && <div className="mt-2 flex flex-wrap items-center gap-2">{meta}</div>}
              </div>
              <button
              type="button"
              onClick={onClose}
              aria-label={t('Close')}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
              
                <X size={18} />
              </button>
            </header>
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">{children}</div>
            {footer && <footer className="flex flex-col-reverse gap-2 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:px-5 sm:py-4 [&_button]:w-full sm:[&_button]:w-auto">{footer}</footer>}
          </motion.aside>
        </>
      }
    </AnimatePresence>);

}