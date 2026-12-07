import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSupplyActions } from '../../hooks/useSupplyActions';
import { useT } from '../../hooks/useT';
import { Drawer } from '../ui/Drawer';
import { DrawerSection } from '../ui/DrawerSection';
import { DetailGrid } from '../ui/DetailGrid';
import { StatusPill } from '../ui/StatusPill';
import { Button } from '../ui/Button';
import { InlineError } from '../ui/InlineError';
import { TextField, inputClass } from '../ui/TextField';
import { formatDate, formatDateTime, formatMMK } from '../../utils/format';
import { bomUnitCost } from '../../utils/stock';

interface QcDecisionDrawerProps {
  batchId: string | null;
  initialMode: 'pass' | 'fail';
  onClose: () => void;
}

export function QcDecisionDrawer({ batchId, initialMode, onClose }: QcDecisionDrawerProps) {
  const { data } = useStore();
  const { recordQc } = useSupplyActions();
  const t = useT();
  const batch = data.batches.find((b) => b.id === batchId && b.status === 'QC Hold') ?? null;
  const product = batch ? data.products.find((p) => p.id === batch.productId) : undefined;
  const unitCost = product ? bomUnitCost(data, product) : 0;
  const [passed, setPassed] = useState('');
  const [failed, setFailed] = useState('');
  const [cost, setCost] = useState('');
  const [costEdited, setCostEdited] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!batch) return;
    const p = initialMode === 'pass' ? batch.qty : 0;
    setPassed(String(p));
    setFailed(String(batch.qty - p));
    setCost(String(Math.round((batch.qty - p) * unitCost)));
    setCostEdited(false);
    setNote('');
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId, initialMode]);

  function changePassed(v: string) {
    setPassed(v);
    setError(null);
    const n = parseInt(v, 10);
    if (batch && n >= 0 && n <= batch.qty) {
      setFailed(String(batch.qty - n));
      if (!costEdited) setCost(String(Math.round((batch.qty - n) * unitCost)));
    }
  }

  function changeFailed(v: string) {
    setFailed(v);
    setError(null);
    const n = parseInt(v, 10);
    if (batch && n >= 0 && n <= batch.qty) {
      setPassed(String(batch.qty - n));
      if (!costEdited) setCost(String(Math.round(n * unitCost)));
    }
  }

  const p = parseInt(passed, 10);
  const f = parseInt(failed, 10);
  const label = !batch ? '' : p === batch.qty ? t('Record pass') : p === 0 ? t('Record fail') : t('Record partial pass');

  function confirm() {
    if (!batch) return;
    const c = parseFloat(cost);
    if (!(p >= 0) || !(f >= 0) || String(p) !== passed.trim() || String(f) !== failed.trim()) return setError(t('Enter whole numbers for passed and failed quantity'));
    if (p + f !== batch.qty) return setError(t('Passed and failed must add up to the batch quantity ({qty}).', { qty: batch.qty }));
    if (f > 0 && (cost === '' || !(c >= 0))) return setError(t('Wastage cost must be 0 or more'));
    recordQc({ batchId: batch.id, passedQty: p, failedQty: f, note: note.trim(), failCost: f > 0 ? c : 0 });
    onClose();
  }

  return (
    <Drawer
      open={!!batch}
      onClose={onClose}
      eyebrow={t('QC decision · Batch {id}', { id: batch?.id ?? '' })}
      title={product?.name ?? ''}
      meta={batch && <StatusPill status={batch.status} />}
      footer={
      <>
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button icon={Check} onClick={confirm} className={p === 0 ? '!bg-red-600 hover:!bg-red-700' : ''}>
            {label}
          </Button>
        </>
      }>
      
      {batch && product &&
      <>
          <DetailGrid
          items={[
          { label: t('Batch'), value: batch.id },
          { label: t('Produced'), value: formatDate(batch.date) },
          { label: t('Quantity'), value: `${batch.qty} ${product.unit}`, numeric: true },
          { label: t('Material cost per unit'), value: formatMMK(unitCost), numeric: true },
          { label: t('Sent at'), value: formatDateTime(batch.sentToQcAt) },
          { label: t('Sent by'), value: batch.sentToQcBy ?? '—' }]
          } />
        
          <DrawerSection title={t('Inspection result')} aside={t('Must add up to {qty}', { qty: batch.qty })}>
            <div className="mb-3 flex gap-2">
              <Button size="sm" variant="success" onClick={() => changePassed(String(batch.qty))}>
                {t('Pass all')}
              </Button>
              <Button size="sm" variant="danger" onClick={() => changeFailed(String(batch.qty))}>
                {t('Fail all')}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <TextField label={t('Passed quantity')} type="number" min="0" max={batch.qty} step="1" value={passed} onChange={(e) => changePassed(e.target.value)} className="text-right tabular-nums" />
              <TextField label={t('Failed quantity')} type="number" min="0" max={batch.qty} step="1" value={failed} onChange={(e) => changeFailed(e.target.value)} className="text-right tabular-nums" />
            </div>
            <p className="mt-2 text-[12px] text-subtle">
              {p > 0 ? t('{count} QR codes will be issued (QR-{id}-01 onward).', { count: p, id: batch.id }) : t('No QR codes will be issued. The batch will be recorded as Failed.')}
            </p>
            {f > 0 &&
          <div className="mt-3">
                <TextField
              label={t('QC Failed wastage cost MMK')}
              type="number"
              min="0"
              value={cost}
              onChange={(e) => {
                setCost(e.target.value);
                setCostEdited(true);
                setError(null);
              }}
              className="text-right tabular-nums" />
            
                <p className="mt-1 text-[12px] text-subtle">{t('Default: {qty} × {unit} BOM cost = {amount}', { qty: f, unit: formatMMK(unitCost), amount: formatMMK(f * unitCost) })}</p>
              </div>
          }
            <label className="mt-3 flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-subtle">{t('Note (optional)')}</span>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputClass} h-auto py-2`} />
            </label>
          </DrawerSection>
          {error && <InlineError>{error}</InlineError>}
        </>
      }
    </Drawer>);

}