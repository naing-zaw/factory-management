import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ShieldAlert, XCircle, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSupplyActions } from '../../hooks/useSupplyActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { Tabs } from '../../components/ui/Tabs';
import { Composer } from '../../components/ui/Composer';
import { TextField } from '../../components/ui/TextField';
import { SelectField } from '../../components/ui/SelectField';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { RowActions } from '../../components/ui/RowActions';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { BatchDrawer } from '../../components/production/BatchDrawer';
import { TODAY_MMDD, formatDate, formatDateTime, matchesSearch } from '../../utils/format';
import { nextSeqId } from '../../utils/ids';
import { can, canOpenPath } from '../../utils/permissions';
import type { Requirement } from '../../utils/stock';
import type { Batch, BatchStatus } from '../../types/store';

const ACTIVE: BatchStatus[] = ['Planned', 'In progress', 'QC Hold'];

export function ProductionPage() {
  const { data, currentUser } = useStore();
  const { addBatch, startBatch, sendToQc, cancelBatch } = useSupplyActions();
  const t = useT();
  const canOperate = can(currentUser?.role, 'production.operate');
  const canOpenQc = canOpenPath(currentUser?.role, '/qc');
  const [tab, setTab] = useState('active');
  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState('');
  const [qty, setQty] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shortages, setShortages] = useState<Requirement[] | null>(null);

  const nextId = nextSeqId(data.batches.map((b) => b.id), `22${TODAY_MMDD}`, 2);
  const product = (id: string) => data.products.find((p) => p.id === id);
  const active = data.batches.filter((b) => ACTIVE.includes(b.status));
  const records = data.batches.filter((b) => !ACTIVE.includes(b.status));
  const rows = (tab === 'active' ? active : records).filter((b) => matchesSearch(search, b.id, product(b.productId)?.name, b.status));

  function handleAdd() {
    const q = parseInt(qty, 10);
    if (!productId) return setError(t('Choose a product from Product Setup'));
    if (!(q > 0) || String(q) !== qty.trim()) return setError(t('Quantity must be a whole number greater than 0'));
    setError(null);
    addBatch(productId, q);
    setQty('');
  }

  function openBatch(id: string) {
    setSelectedId(id);
    setShortages(null);
  }

  function handleStart(id: string) {
    const short = startBatch(id);
    setSelectedId(id);
    setShortages(short.length ? short : null);
  }

  const base: Column<Batch>[] = [
  { key: 'id', header: t('Batch'), render: (b) => <span className="font-medium tabular-nums">{b.id}</span> },
  { key: 'date', header: t('Date'), render: (b) => <span className="tabular-nums">{formatDate(b.date)}</span> },
  { key: 'product', header: t('Product'), render: (b) => product(b.productId)?.name ?? b.productId },
  { key: 'qty', header: t('Quantity'), align: 'right', render: (b) => `${b.qty} ${product(b.productId)?.unit ?? ''}` },
  { key: 'status', header: t('Status'), render: (b) => <StatusPill status={b.status} /> }];


  const activeColumns: Column<Batch>[] = [
  ...base,
  {
    key: 'action',
    header: '',
    align: 'right',
    render: (b) =>
    <RowActions>
          {b.status === 'QC Hold' ?
      canOpenQc ?
      <Link to="/qc" className="inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:underline">
              {t('In QC queue')} <ArrowUpRight size={14} aria-hidden="true" />
            </Link> :
      <span className="text-[12px] text-subtle">{t('In QC queue')}</span> :
      canOperate ?
      <>
              {b.status === 'Planned' &&
        <Button size="sm" variant="secondary" icon={Play} onClick={() => handleStart(b.id)}>
                  {t('Start')}
                </Button>
        }
              {b.status === 'In progress' &&
        <Button size="sm" variant="secondary" icon={ShieldAlert} onClick={() => sendToQc(b.id)}>
                  {t('Send to QC')}
                </Button>
        }
              <Button size="sm" variant="ghost" icon={XCircle} onClick={() => cancelBatch(b.id)}>
                {t('Cancel')}
              </Button>
            </> :

      <span className="text-[12px] text-subtle">{t('View only')}</span>
      }
        </RowActions>

  }];


  const recordColumns: Column<Batch>[] = [
  ...base,
  { key: 'closed', header: t('Closed'), render: (b) => <span className="tabular-nums">{formatDateTime(b.closedAt)}</span> },
  {
    key: 'qc',
    header: t('QC record'),
    render: (b) => {
      const r = data.qcRecords.find((x) => x.batchId === b.id);
      return r ? `${r.officer} · ${r.passedQty}/${r.failedQty}` : <span className="text-subtle">—</span>;
    }
  },
  { key: 'qr', header: t('QR codes'), align: 'right', render: (b) => data.qrCodes.filter((q) => q.batchId === b.id).length }];


  return (
    <div className="space-y-5">
      <PageHeader title={t('Production')} description={t('Plan batches, start them on the line, and hand them to QC.')} />

      {canOperate ?
      <Composer title={t('New batch')} hint={t("Planned batches don't draw materials until started.")} onSubmit={handleAdd} error={error}>
          <TextField label={t('Batch')} value={nextId} readOnly containerClassName="w-[130px]" className="tabular-nums" />
          <SelectField
          label={t('Product')}
          value={productId}
          onChange={(e) => {
            setProductId(e.target.value);
            setError(null);
          }}
          options={[{ value: '', label: t('Choose product') }, ...data.products.map((p) => ({ value: p.id, label: `${p.name} (${p.unit})` }))]}
          containerClassName="w-[240px]" />
        
          <TextField label={t('Quantity')} type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)} containerClassName="w-[120px]" className="text-right tabular-nums" />
          <TextField label={t('Status')} value={t('Planned')} readOnly containerClassName="w-[130px]" />
        </Composer> :

      <p className="rounded-[14px] border border-line bg-white px-5 py-3 text-[13px] text-subtle">{t('Your role can view production but not change batches.')}</p>
      }

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
        { id: 'active', label: t('Active Batches'), count: active.length },
        { id: 'records', label: t('Production Records'), count: records.length }]
        } />
      
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search batch or product')} />
      <DataTable columns={tab === 'active' ? activeColumns : recordColumns} rows={rows} rowKey={(b) => b.id} onRowClick={(b) => openBatch(b.id)} />

      <BatchDrawer
        batchId={selectedId}
        shortages={shortages}
        canOperate={canOperate}
        onClose={() => {
          setSelectedId(null);
          setShortages(null);
        }}
        onStart={handleStart}
        onSendToQc={(id) => sendToQc(id)}
        onCancel={(id) => cancelBatch(id)} />
      
    </div>);

}