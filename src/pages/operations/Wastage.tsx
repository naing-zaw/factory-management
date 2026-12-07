import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSupplyActions } from '../../hooks/useSupplyActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { DateRangeFilter } from '../../components/ui/DateRangeFilter';
import { Tabs } from '../../components/ui/Tabs';
import { Composer } from '../../components/ui/Composer';
import { TextField } from '../../components/ui/TextField';
import { SelectField } from '../../components/ui/SelectField';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { DrawerSection } from '../../components/ui/DrawerSection';
import { DetailGrid } from '../../components/ui/DetailGrid';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { PrintPreview } from '../../components/print/PrintPreview';
import { PrintTable } from '../../components/print/PrintTable';
import { TODAY, formatDate, formatDateTime, formatMMK, formatNumber, formatRange, inRange, matchesSearch, qtyByUnit } from '../../utils/format';
import { latestPrice, materialSummary } from '../../utils/stock';
import type { Wastage } from '../../types/store';

export function WastagePage() {
  const { data } = useStore();
  const { addWastage } = useSupplyActions();
  const t = useT();
  const [tab, setTab] = useState('raw');
  const [search, setSearch] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [date, setDate] = useState(TODAY);
  const [materialId, setMaterialId] = useState(data.materials[0]?.id ?? '');
  const [qty, setQty] = useState('');
  const [cost, setCost] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [printOpen, setPrintOpen] = useState(false);

  const material = (id?: string) => data.materials.find((m) => m.id === id);
  const product = (id?: string) => data.products.find((p) => p.id === id);
  const itemName = (w: Wastage) => (w.kind === 'raw' ? material(w.materialId)?.name : product(w.productId)?.name) ?? '—';
  const itemUnit = (w: Wastage) => (w.kind === 'raw' ? material(w.materialId)?.unit : product(w.productId)?.unit) ?? '';
  const sourceLabel = (w: Wastage) => w.kind === 'raw' ? 'Raw material' : 'QC failed';

  const filtered = data.wastage.
  filter((w) => inRange(w.date, start, end)).
  filter((w) => matchesSearch(search, itemName(w), w.note, w.sourceBatchId, w.user)).
  sort((a, b) => a.date === b.date ? b.id.localeCompare(a.id) : a.date < b.date ? 1 : -1);
  const raw = filtered.filter((w) => w.kind === 'raw');
  const qc = filtered.filter((w) => w.kind === 'qc');
  const rows = tab === 'raw' ? raw : tab === 'qc' ? qc : filtered;
  const total = rows.reduce((s, w) => s + w.cost, 0);
  const selected = data.wastage.find((w) => w.id === selectedId) ?? null;
  const selMaterial = material(materialId);
  const onHand = selMaterial ? materialSummary(data, selMaterial.id).onHand : 0;
  const suggested = selMaterial && parseFloat(qty) > 0 ? Math.round(parseFloat(qty) * latestPrice(data, selMaterial.id)) : null;
  const tabLabel = tab === 'raw' ? t('Raw Materials') : tab === 'qc' ? t('QC Failed') : t('Removed History');

  function handleAdd() {
    const q = parseFloat(qty);
    const c = parseFloat(cost);
    if (!date) return setError(t('Choose a date'));
    if (!selMaterial) return setError(t('Choose a material'));
    if (!(q > 0)) return setError(t('Quantity must be greater than 0'));
    if (q > onHand) return setError(t('Quantity cannot exceed on hand: {qty} {unit} of {name}', { qty: formatNumber(onHand), unit: selMaterial.unit, name: selMaterial.name }));
    if (cost === '' || !(c >= 0)) return setError(t('Cost must be 0 or more'));
    setError(null);
    addWastage({ date, materialId, qty: q, cost: c });
    setQty('');
    setCost('');
  }

  const dateCol: Column<Wastage> = { key: 'date', header: t('Date'), render: (w) => <span className="tabular-nums">{formatDate(w.date)}</span> };
  const qtyCol: Column<Wastage> = { key: 'qty', header: t('Quantity'), align: 'right', render: (w) => `${formatNumber(w.qty)} ${itemUnit(w)}` };
  const costCol: Column<Wastage> = { key: 'cost', header: t('Cost'), align: 'right', render: (w) => <span className="font-medium">{formatMMK(w.cost)}</span> };
  const userCol: Column<Wastage> = { key: 'user', header: t('User'), render: (w) => w.user };

  const columns: Record<string, Column<Wastage>[]> = {
    raw: [dateCol, { key: 'm', header: t('Material'), render: (w) => <span className="font-medium">{itemName(w)}</span> }, userCol, qtyCol, costCol],
    qc: [
    dateCol,
    { key: 'p', header: t('Product'), render: (w) => <span className="font-medium">{itemName(w)}</span> },
    { key: 'b', header: t('Batch'), render: (w) => <span className="tabular-nums">{w.sourceBatchId ?? '—'}</span> },
    { key: 'r', header: t('QC record'), render: (w) => <span className="tabular-nums text-subtle">{w.qcRecordId ?? '—'}</span> },
    userCol,
    qtyCol,
    costCol],

    history: [
    dateCol,
    { key: 's', header: t('Source'), render: (w) => <StatusPill status={sourceLabel(w)} /> },
    { key: 'i', header: t('Item'), render: (w) => <span className="font-medium">{itemName(w)}</span> },
    userCol,
    qtyCol,
    costCol]

  };

  const selBatch = selected?.sourceBatchId ? data.batches.find((b) => b.id === selected.sourceBatchId) : undefined;
  const selRecord = selected ? data.qcRecords.find((r) => r.id === selected.qcRecordId || selected.kind === 'qc' && r.batchId === selected.sourceBatchId) : undefined;

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Wastage')}
        description={t('Damaged raw materials and QC-failed products removed from stock, with their cost.')}
        actions={
        <Button icon={Printer} onClick={() => setPrintOpen(true)}>
            {t('Print')}
          </Button>
        } />
      
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
        { id: 'raw', label: t('Raw Materials'), count: raw.length },
        { id: 'qc', label: t('QC Failed'), count: qc.length },
        { id: 'history', label: t('Removed History'), count: filtered.length }]
        } />
      

      {tab === 'raw' &&
      <Composer
        title={t('Record raw-material loss')}
        hint={selMaterial ? t('On hand: {qty} {unit}', { qty: formatNumber(onHand), unit: selMaterial.unit }) + (suggested !== null ? ` · ${t('≈ {amount} at latest price', { amount: formatMMK(suggested) })}` : '') : undefined}
        onSubmit={handleAdd}
        error={error}>
        
          <TextField label={t('Date')} type="date" value={date} onChange={(e) => setDate(e.target.value)} containerClassName="w-[160px]" />
          <SelectField
          label={t('Material')}
          value={materialId}
          onChange={(e) => {
            setMaterialId(e.target.value);
            setError(null);
          }}
          options={data.materials.map((m) => ({ value: m.id, label: `${m.name} (${m.unit})` }))}
          containerClassName="w-[200px]" />
        
          <TextField label={`${t('Quantity')}${selMaterial ? ` (${selMaterial.unit})` : ''}`} type="number" min="0" step="any" value={qty} onChange={(e) => setQty(e.target.value)} containerClassName="w-[130px]" className="text-right tabular-nums" />
          <TextField label={t('Cost MMK')} type="number" min="0" step="any" value={cost} onChange={(e) => setCost(e.target.value)} placeholder={suggested !== null ? String(suggested) : ''} containerClassName="w-[150px]" className="text-right tabular-nums" />
        </Composer>
      }
      {tab === 'qc' && <p className="rounded-[14px] border border-line bg-white px-5 py-3 text-[13px] text-subtle">{t('QC Failed rows are created by QC decisions only. Open a row to see its batch and QC record.')}</p>}

      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search item, batch or user')}>
        <DateRangeFilter
          start={start}
          end={end}
          onChange={(s, e) => {
            setStart(s);
            setEnd(e);
          }} />
        
      </FilterBar>

      <DataTable
        columns={columns[tab]}
        rows={rows}
        rowKey={(w) => w.id}
        onRowClick={(w) => setSelectedId(w.id)}
        footer={
        <>
            <span className="tabular-nums">{t('{count} records', { count: rows.length })}</span>
            <span className="tabular-nums">
              {t('Cost')} <span className="ml-2 font-medium text-ink">{formatMMK(total)}</span>
            </span>
          </>
        } />
      

      <Drawer open={!!selected} onClose={() => setSelectedId(null)} eyebrow={t('Wastage {id}', { id: selected?.id ?? '' })} title={selected ? itemName(selected) : ''} meta={selected && <StatusPill status={sourceLabel(selected)} />}>
        {selected &&
        <>
            <DetailGrid
            items={[
            { label: t('Date'), value: formatDate(selected.date) },
            { label: t('User'), value: selected.user },
            { label: t('Quantity'), value: `${formatNumber(selected.qty)} ${itemUnit(selected)}`, numeric: true },
            { label: t('Cost'), value: formatMMK(selected.cost), numeric: true },
            { label: t('Note'), value: selected.note || '—' },
            { label: t('Source'), value: t(sourceLabel(selected)) }]
            } />
          
            {selected.kind === 'raw' && selected.materialId &&
          <DrawerSection title={t('Material position')}>
                {(() => {
              const s = materialSummary(data, selected.materialId);
              const u = itemUnit(selected);
              return (
                <DetailGrid
                  items={[
                  { label: t('Purchased'), value: `${formatNumber(s.purchased)} ${u}`, numeric: true },
                  { label: t('Total wasted'), value: `${formatNumber(s.wasted)} ${u}`, numeric: true },
                  { label: t('Consumed by batches'), value: `${formatNumber(s.consumed)} ${u}`, numeric: true },
                  { label: t('On hand'), value: `${formatNumber(s.onHand)} ${u}`, numeric: true }]
                  } />);


            })()}
              </DrawerSection>
          }
            {selected.kind === 'qc' &&
          <>
                <DrawerSection title={t('Batch')} aside={<Link to="/production" className="font-medium text-brand hover:underline">{t('Open Production')}</Link>}>
                  {selBatch ?
              <DetailGrid
                items={[
                { label: t('Batch'), value: selBatch.id },
                { label: t('Status'), value: <StatusPill status={selBatch.status} /> },
                { label: t('Quantity'), value: selBatch.qty, numeric: true },
                { label: t('Production date'), value: formatDate(selBatch.date) }]
                } /> :


              <p className="text-[13px] text-subtle">{t('Batch {id} is not in Production Records.', { id: selected.sourceBatchId ?? '—' })}</p>
              }
                </DrawerSection>
                <DrawerSection title={t('QC record')} aside={<Link to="/qc" className="font-medium text-brand hover:underline">{t('Open QC')}</Link>}>
                  {selRecord ?
              <DetailGrid
                items={[
                { label: t('Result'), value: <StatusPill status={selRecord.result} /> },
                { label: t('Officer'), value: selRecord.officer },
                { label: t('Passed / failed'), value: `${selRecord.passedQty} / ${selRecord.failedQty}`, numeric: true },
                { label: t('Checked'), value: formatDateTime(selRecord.at) }]
                } /> :


              <p className="text-[13px] text-subtle">{t('No QC record linked.')}</p>
              }
                </DrawerSection>
              </>
          }
          </>
        }
      </Drawer>

      <PrintPreview open={printOpen} onClose={() => setPrintOpen(false)} title={t('Wastage report')} subtitle={`${tabLabel} · ${formatRange(start, end, t('All dates'))}`}>
        <PrintTable
          rows={rows}
          rowKey={(w) => w.id}
          columns={[
          { key: 'd', header: t('Date'), render: (w) => formatDate(w.date) },
          { key: 's', header: t('Source'), render: (w) => t(sourceLabel(w)) },
          { key: 'i', header: t('Item'), render: (w) => `${itemName(w)}${w.sourceBatchId ? ` · ${w.sourceBatchId}` : ''}` },
          { key: 'u', header: t('User'), render: (w) => w.user },
          { key: 'q', header: t('Quantity'), align: 'right', render: (w) => `${formatNumber(w.qty)} ${itemUnit(w)}` },
          { key: 'c', header: t('Cost'), align: 'right', render: (w) => formatMMK(w.cost) }]
          }
          totals={[t('Total'), '', t('{count} records', { count: rows.length }), '', qtyByUnit(rows.map((w) => ({ qty: w.qty, unit: itemUnit(w) }))), formatMMK(total)]} />
        
      </PrintPreview>
    </div>);

}