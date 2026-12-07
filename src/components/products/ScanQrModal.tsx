import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScanLine } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { InlineError } from '../ui/InlineError';

export function ScanQrModal({ open, onClose }: {open: boolean;onClose: () => void;}) {
  const { data } = useStore();
  const t = useT();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const known = data.qrCodes.slice(0, 8);

  useEffect(() => {
    if (open) {
      setCode('');
      setError(null);
    }
  }, [open]);

  function submit(value: string) {
    const c = value.trim();
    if (!c) {
      setError(t('Enter or pick a QR code'));
      return;
    }
    onClose();
    navigate(`/trace/${encodeURIComponent(c)}`);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('Scan QR')}
      description={t('Type a code or pick a recent one to open its traceability record.')}
      footer={
      <>
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button icon={ScanLine} onClick={() => submit(code)}>
            {t('Open trace')}
          </Button>
        </>
      }>
      
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(code);
        }}>
        
        <TextField
          autoFocus
          label={t('QR code')}
          placeholder="QR-22102001-07"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError(null);
          }} />
        
      </form>
      {error && <InlineError>{error}</InlineError>}
      <div>
        <p className="mb-2 text-[12px] font-medium text-subtle">{t('Known codes')}</p>
        {known.length === 0 ?
        <p className="text-[13px] text-subtle">{t('No QR codes issued yet.')}</p> :

        <div className="flex flex-wrap gap-1.5">
            {known.map((q) =>
          <button
            key={q.code}
            type="button"
            onClick={() => submit(q.code)}
            className="rounded-md border border-line bg-[#F8FAFC] px-2 py-1 text-[12px] tabular-nums text-slate-700 hover:border-brand/40 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
            
                {q.code}
              </button>
          )}
          </div>
        }
      </div>
    </Modal>);

}