import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { Card } from '../../components/ui/Card';
import { Chips } from '../../components/ui/Chips';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { RowActions } from '../../components/ui/RowActions';
import { Drawer } from '../../components/ui/Drawer';
import { DrawerSection } from '../../components/ui/DrawerSection';
import { DetailGrid } from '../../components/ui/DetailGrid';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { QcDecisionDrawer } from '../../components/qc/QcDecisionDrawer';
import { formatDate, formatDateTime, formatMMK, matchesSearch } from '../../utils/format';
import type { Batch, QcRecord } from '../../types/store';

export function QcPage() {
  const { data } = useStore();
  const t = useT();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [decision, setDecision] = useState<{batchId: string;mode: 'pass' | 'fail';} | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);

  const product = (id: string) => data.products.find((p) => p.id === id);
  const batchProduct = (batchId: string) => product(data.batches.find((b) => b.id === batchId)?.productId ?? '');
  const holds = data.batches.filter((b) => b.status === 'QC Hold');
  const searched = data.qcRecords.filter((r) => matchesSearch(search, r.batchId, batchProduct(r.batchId)?.name, r.officer, r.note));
  const history = searched.filter((r) => filter === 'all' || r.result.toLowerCase() === filter);
  const record = data.qcRecords.find((r) => r.id === recordId) ?? null;

  const holdColumns: Column<Batch>[] = [
  { key: 'id', header: t('Batch'), render: (b) => <span className="font-medium tabular-nums">{b.id}</span> },
  { key: 'product', header: t('Product'), render: (b) => product(b.productId)?.name ?? b.productId },
  { key: 'qty', header: t('Quantity'), align: 'right', render: (b) => `${b.qty} ${product(b.productId)?.unit ?? ''}` },
  { key: 'sentAt', header: t('Sent at'), render: (b) => <span className="tabular-nums">{formatDateTime(b.sentToQcAt)}</span> },
  { key: 'sentBy', header: t('Sent by'), render: (b) => b.sentToQcBy ?? '—' },
  {
    key: 'actions',
    header: t('Decision'),
    align: 'right',
    render: (b) =>
    <RowActions>
          <Button size="sm" variant="success" icon={Check} onClick={() => setDecision({ batchId: b.id, mode: 'pass' })}>
            {t('Pass')}
          </Button>
          <Button size="sm" variant="danger" icon={X} onClick={() => setDecision({ batchId: b.id, mode: 'fail' })}>
            {t('Fail')}
          </Button>
        </RowActions>

  }];


  const historyColumns: Column<QcRecord>[] = [
  { key: 'at', header: t('Date'), render: (r) => <span className="tabular-nums">{formatDateTime(r.at)}</span> },
  { key: 'batch', header: t('Batch'), render: (r) => <span className="font-medium tabular-nums">{r.batchId}</span> },
  { key: 'product', header: t('Product'), render: (r) => batchProduct(r.batchId)?.name ?? '—' },
  { key: 'result', header: t('Result'), render: (r) => <StatusPill status={r.result} /> },
  { key: 'passed', header: t('Passed qty'), align: 'right', render: (r) => r.passedQty },
  { key: 'failed', header: t('Failed qty'), align: 'right', render: (r) => r.failedQty ? <span className="text-red-700">{r.failedQty}</span> : 0 },
  { key: 'officer', header: t('Officer'), render: (r) => r.officer },
  { key: 'note', header: t('Note'), render: (r) => <span className="text-slate-600">{r.note || '—'}</span> }];


  const recordWaste = record ? data.wastage.filter((w) => w.qcRecordId === record.id || w.kind === 'qc' && w.sourceBatchId === record.batchId) : [];
  const recordCodes = record ? data.qrCodes.filter((q) => q.batchId === record.batchId) : [];

  return (
    <div className="space-y-5">
      <PageHeader title={t('QC')} description={t('Inspect batches on hold; passed units get QR codes, failed units move to wastage.')} />

      <Card title={t('QC-Hold Products')} description={t('Batches waiting for inspection.')}>
        <DataTable compact columns={holdColumns} rows={holds} rowKey={(b) => b.id} onRowClick={(b) => setDecision({ batchId: b.id, mode: 'pass' })} emptyText={t('No batches on QC hold')} />
      </Card>

      <Card title={t('QC Recorded History')} description={t('Every inspection with passed and failed quantities.')}>
        <div className="space-y-3">
          <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search batch, product or officer')}>
            <Chips
              label={t('Result')}
              value={filter}
              onChange={setFilter}
              items={[
              { id: 'all', label: t('All'), count: searched.length },
              { id: 'pass', label: t('Pass'), count: searched.filter((r) => r.result === 'Pass').length },
              { id: 'fail', label: t('Fail'), count: searched.filter((r) => r.result === 'Fail').length }]
              } />
            
          </FilterBar>
          <DataTable compact columns={historyColumns} rows={history} rowKey={(r) => r.id} onRowClick={(r) => setRecordId(r.id)} />
        </div>
      </Card>

      <QcDecisionDrawer batchId={decision?.batchId ?? null} initialMode={decision?.mode ?? 'pass'} onClose={() => setDecision(null)} />

      <Drawer open={!!record} onClose={() => setRecordId(null)} eyebrow={t('QC record')} title={record ? t('Batch {id}', { id: record.batchId }) : ''} meta={record && <StatusPill status={record.result} />}>
        {record &&
        <>
            <DetailGrid
            items={[
            { label: t('Product'), value: batchProduct(record.batchId)?.name ?? '—' },
            { label: t('Officer'), value: record.officer },
            { label: t('Passed qty'), value: record.passedQty, numeric: true },
            { label: t('Failed qty'), value: record.failedQty, numeric: true },
            { label: t('Checked'), value: formatDateTime(record.at) },
            { label: t('Note'), value: record.note || '—' }]
            } />
          
            {recordCodes.length > 0 &&
          <DrawerSection title={t('QR codes')} aside={String(recordCodes.length)}>
                <div className="flex max-h-[160px] flex-wrap gap-1.5 overflow-y-auto">
                  {recordCodes.map((q) =>
              <Link key={q.code} to={`/trace/${encodeURIComponent(q.code)}`} className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[12px] tabular-nums text-slate-700 hover:bg-brand-soft hover:text-brand">
                      {q.code}
                    </Link>
              )}
                </div>
              </DrawerSection>
          }
            {recordWaste.length > 0 &&
          <DrawerSection title={t('QC Failed wastage')}>
                <DataTable
              compact
              rows={recordWaste}
              rowKey={(w) => w.id}
              columns={[
              { key: 'd', header: t('Date'), render: (w) => formatDate(w.date) },
              { key: 'q', header: t('Quantity'), align: 'right', render: (w) => w.qty },
              { key: 'c', header: t('Cost'), align: 'right', render: (w) => formatMMK(w.cost) }]
              } />
            
              </DrawerSection>
          }
          </>
        }
      </Drawer>
    </div>);

}