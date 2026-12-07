import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useT } from '../../hooks/useT';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

export function Modal({ open, onClose, title, description, footer, children }: ModalProps) {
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
      <motion.div
        className="fixed inset-0 z-[55] flex items-end justify-center bg-slate-900/30 p-0 print:hidden sm:items-center sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}>
        
          <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="max-h-[92vh] w-full overflow-y-auto rounded-t-[16px] border border-line bg-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)] sm:max-w-[460px] sm:rounded-[14px]"
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}>
          
            <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
                {description && <p className="mt-0.5 text-[13px] text-subtle">{description}</p>}
              </div>
              <button type="button" onClick={onClose} aria-label={t('Close')} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-ink">
                <X size={18} />
              </button>
            </header>
            {children && <div className="space-y-4 px-5 py-5">{children}</div>}
            {footer && <footer className="flex flex-col-reverse gap-2 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:px-5 sm:py-4 [&_button]:w-full sm:[&_button]:w-auto">{footer}</footer>}
          </motion.div>
        </motion.div>
      }
    </AnimatePresence>);

}