import React from 'react';
import { Link } from 'react-router-dom';
import { Play, ShieldAlert, XCircle } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { Drawer } from '../ui/Drawer';
import { DrawerSection } from '../ui/DrawerSection';
import { DetailGrid } from '../ui/DetailGrid';
import { DataTable } from '../ui/DataTable';
import { StatusPill } from '../ui/StatusPill';
import { Button } from '../ui/Button';
import { InlineError } from '../ui/InlineError';
import { formatDate, formatDateTime, formatMMK, formatNumber } from '../../utils/format';
import { batchConsumption, batchRequirements, type Requirement } from '../../utils/stock';

interface BatchDrawerProps {
  batchId: string | null;
  shortages: Requirement[] | null;
  canOperate: boolean;
  onClose: () => void;
  onStart: (id: string) => void;
  onSendToQc: (id: string) => void;
  onCancel: (id: string) => void;
}

export function BatchDrawer({ batchId, shortages, canOperate, onClose, onStart, onSendToQc, onCancel }: BatchDrawerProps) {
  const { data } = useStore();
  const t = useT();
  const batch = data.batches.find((b) => b.id === batchId) ?? null;
  const product = batch ? data.products.find((p) => p.id === batch.productId) : undefined;
  const material = (id: string) => data.materials.find((m) => m.id === id);
  const reqs = batch ? batchRequirements(data, batch) : [];
  const consumed = batch ? batchConsumption(batch) : [];
  const qc = batch ? data.qcRecords.find((r) => r.batchId === batch.id) : undefined;
  const codes = batch ? data.qrCodes.filter((q) => q.batchId === batch.id) : [];
  const waste = batch ? data.wastage.filter((w) => w.sourceBatchId === batch.id) : [];

  let footer: React.ReactNode;
  if (batch && canOperate && batch.status === 'Planned') {
    footer =
    <>
        <Button variant="danger" icon={XCircle} onClick={() => onCancel(batch.id)}>
          {t('Cancel batch')}
        </Button>
        <Button icon={Play} onClick={() => onStart(batch.id)}>
          {t('Start')}
        </Button>
      </>;

  } else if (batch && canOperate && batch.status === 'In progress') {
    footer =
    <>
        <Button variant="danger" icon={XCircle} onClick={() => onCancel(batch.id)}>
          {t('Cancel batch')}
        </Button>
        <Button icon={ShieldAlert} onClick={() => onSendToQc(batch.id)}>
          {t('Send to QC')}
        </Button>
      </>;

  }

  return (
    <Drawer open={!!batch} onClose={onClose} eyebrow={t('Batch {id}', { id: batch?.id ?? '' })} title={product?.name ?? ''} meta={batch && <StatusPill status={batch.status} />} footer={footer}>
      {batch && product &&
      <>
          {shortages && shortages.length > 0 && batch.status === 'Planned' &&
        <InlineError>
              <p className="font-medium">{t('Start blocked: not enough material. Nothing was deducted.')}</p>
              <ul className="mt-1.5 space-y-0.5">
                {shortages.map((s) =>
            <li key={s.materialId} className="tabular-nums">
                    {t('{name}: on hand {onHand} {unit}, required {required} {unit}', { name: s.name, onHand: formatNumber(s.onHand), required: formatNumber(s.required), unit: s.unit })}
                  </li>
            )}
              </ul>
            </InlineError>
        }

          <DetailGrid
          items={[
          { label: t('Batch'), value: batch.id },
          { label: t('Date'), value: formatDate(batch.date) },
          { label: t('Quantity'), value: `${batch.qty} ${product.unit}`, numeric: true },
          { label: t('Created by'), value: batch.createdBy },
          { label: t('Started'), value: formatDateTime(batch.startedAt) },
          { label: t('Sent to QC'), value: batch.sentToQcAt ? `${formatDateTime(batch.sentToQcAt)} · ${batch.sentToQcBy ?? ''}` : '—' }]
          } />
        

          {batch.status === 'Planned' ?
        <DrawerSection title={t('Material requirement')} aside={t('Checked against on hand')}>
              <DataTable
            compact
            rows={reqs}
            rowKey={(r) => r.materialId}
            columns={[
            { key: 'm', header: t('Material'), render: (r) => r.name },
            { key: 'req', header: t('Required'), align: 'right', render: (r) => `${formatNumber(r.required)} ${r.unit}` },
            { key: 'oh', header: t('On hand'), align: 'right', render: (r) => formatNumber(r.onHand) },
            { key: 'short', header: t('Short'), align: 'right', render: (r) => r.short > 0 ? <span className="font-medium text-red-700">{formatNumber(r.short)}</span> : <span className="text-subtle">—</span> }]
            } />
          
            </DrawerSection> :

        <DrawerSection title={t('Materials consumed')} aside={batch.status === 'Cancelled' ? t('Returned to stock') : t('Drawn from stock')}>
              <DataTable
            compact
            rows={consumed}
            rowKey={(l) => l.materialId}
            emptyText={batch.status === 'Cancelled' ? t('Materials were returned when the batch was cancelled') : t('No consumption recorded')}
            columns={[
            { key: 'm', header: t('Material'), render: (l) => material(l.materialId)?.name ?? l.materialId },
            { key: 'q', header: t('Quantity'), align: 'right', render: (l) => `${formatNumber(l.qty)} ${material(l.materialId)?.unit ?? ''}` }]
            } />
          
            </DrawerSection>
        }

          {batch.status === 'QC Hold' &&
        <p className="rounded-[10px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[13px] text-amber-800">
              {t('This batch is waiting for inspection.')}{' '}
              <Link to="/qc" className="font-medium underline">
                {t('Open QC queue')}
              </Link>
            </p>
        }

          {qc &&
        <DrawerSection title={t('QC record')}>
              <DetailGrid
            items={[
            { label: t('Result'), value: <StatusPill status={qc.result === 'Pass' ? 'Passed' : 'Failed'} /> },
            { label: t('Officer'), value: qc.officer },
            { label: t('Passed / failed'), value: `${qc.passedQty} / ${qc.failedQty}`, numeric: true },
            { label: t('Checked'), value: formatDateTime(qc.at) },
            { label: t('Note'), value: qc.note || '—' },
            { label: t('Wastage cost'), value: formatMMK(waste.reduce((s, w) => s + w.cost, 0)), numeric: true }]
            } />
          
            </DrawerSection>
        }

          {codes.length > 0 &&
        <DrawerSection title={t('QR codes')} aside={String(codes.length)}>
              <div className="flex max-h-[180px] flex-wrap gap-1.5 overflow-y-auto">
                {codes.map((q) =>
            <Link key={q.code} to={`/trace/${encodeURIComponent(q.code)}`} className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[12px] tabular-nums text-slate-700 hover:bg-brand-soft hover:text-brand">
                    {q.code}
                  </Link>
            )}
              </div>
            </DrawerSection>
        }
        </>
      }
    </Drawer>);

}