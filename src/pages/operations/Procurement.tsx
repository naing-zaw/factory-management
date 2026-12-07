import React, { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSupplyActions } from '../../hooks/useSupplyActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { DateRangeFilter } from '../../components/ui/DateRangeFilter';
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
import { unitOptions } from '../../data/options';
import { TODAY, formatDate, formatMMK, formatNumber, formatRange, inRange, matchesSearch, qtyByUnit } from '../../utils/format';
import { nextSeqId } from '../../utils/ids';
import { findMaterialByName, materialSummary, stockStatus } from '../../utils/stock';
import type { Purchase, Unit } from '../../types/store';

export function ProcurementPage() {
  const { data } = useStore();
  const { addPurchase } = useSupplyActions();
  const t = useT();
  const [search, setSearch] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState<Unit | ''>('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [printOpen, setPrintOpen] = useState(false);

  const match = findMaterialByName(data.materials, name);
  const autoId = match?.id ?? nextSeqId(data.materials.map((m) => m.id), 'R', 4);
  const effectiveUnit: Unit | '' = match?.unit ?? unit;
  const material = (id: string) => data.materials.find((m) => m.id === id);

  const rows = useMemo(
    () =>
    data.purchases.
    filter((p) => inRange(p.date, start, end)).
    filter((p) => matchesSearch(search, p.materialId, material(p.materialId)?.name)).
    sort((a, b) => a.date === b.date ? b.id.localeCompare(a.id) : a.date < b.date ? 1 : -1),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, start, end, search]
  );
  const total = rows.reduce((s, p) => s + p.qty * p.unitPrice, 0);
  const qtyTotal = qtyByUnit(rows.map((p) => ({ qty: p.qty, unit: material(p.materialId)?.unit ?? '' })));
  const selected = data.purchases.find((p) => p.id === selectedId) ?? null;
  const rangeLabel = formatRange(start, end, t('All dates'));

  function handleAdd() {
    const q = parseFloat(qty);
    const pr = parseFloat(price);
    if (!name.trim()) return setError(t('Enter a material name'));
    if (!(q > 0)) return setError(t('Quantity must be greater than 0'));
    if (!effectiveUnit) return setError(t('Choose a unit'));
    if (price === '' || !(pr >= 0)) return setError(t('Unit price must be 0 or more'));
    setError(null);
    addPurchase({ materialName: name, unit: effectiveUnit, qty: q, unitPrice: pr });
    setName('');
    setQty('');
    setUnit('');
    setPrice('');
  }

  const columns: Column<Purchase>[] = [
  { key: 'date', header: t('Date'), render: (p) => <span className="tabular-nums">{formatDate(p.date)}</span> },
  { key: 'id', header: t('Raw Material ID'), render: (p) => <span className="tabular-nums text-subtle">{p.materialId}</span> },
  { key: 'material', header: t('Material'), render: (p) => <span className="font-medium">{material(p.materialId)?.name ?? p.materialId}</span> },
  { key: 'qty', header: t('Quantity'), align: 'right', render: (p) => `${formatNumber(p.qty)} ${material(p.materialId)?.unit ?? ''}` },
  { key: 'price', header: t('Unit price'), align: 'right', render: (p) => formatMMK(p.unitPrice) },
  { key: 'total', header: t('Line total'), align: 'right', render: (p) => <span className="font-medium">{formatMMK(p.qty * p.unitPrice)}</span> }];


  const related = selected ? data.purchases.filter((p) => p.materialId === selected.materialId).sort((a, b) => a.date < b.date ? 1 : -1) : [];
  const summary = selected ? materialSummary(data, selected.materialId) : null;
  const selMaterial = selected ? material(selected.materialId) : undefined;

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Procurement')}
        description={t('Record raw-material purchases; every line adds to on-hand stock and purchase cost.')}
        actions={
        <Button icon={Printer} onClick={() => setPrintOpen(true)}>
            {t('Print Procurement')}
          </Button>
        } />
      

      <Composer title={t('New purchase')} hint={t('Purchases are dated today ({date}).', { date: formatDate(TODAY) })} onSubmit={handleAdd} error={error}>
        <TextField label={t('Raw Material ID')} value={autoId} readOnly containerClassName="w-[130px]" className="tabular-nums" />
        <TextField
          label={t('Material name')}
          list="material-names"
          placeholder="Sugar"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          containerClassName="w-[220px]" />
        
        <datalist id="material-names">
          {data.materials.map((m) =>
          <option key={m.id} value={m.name} />
          )}
        </datalist>
        <TextField label={t('Quantity')} type="number" min="0" step="any" value={qty} onChange={(e) => setQty(e.target.value)} containerClassName="w-[120px]" className="text-right tabular-nums" />
        <SelectField
          label={t('Unit')}
          value={effectiveUnit}
          disabled={!!match}
          onChange={(e) => setUnit(e.target.value as Unit)}
          options={[{ value: '', label: '—' }, ...unitOptions.map((u) => ({ value: u, label: u }))]}
          containerClassName="w-[110px]" />
        
        <TextField label={t('Unit price MMK')} type="number" min="0" step="any" value={price} onChange={(e) => setPrice(e.target.value)} containerClassName="w-[150px]" className="text-right tabular-nums" />
      </Composer>

      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search material or ID')}>
        <DateRangeFilter
          start={start}
          end={end}
          onChange={(s, e) => {
            setStart(s);
            setEnd(e);
          }} />
        
      </FilterBar>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(p) => p.id}
        onRowClick={(p) => setSelectedId(p.id)}
        footer={
        <>
            <span className="tabular-nums">{t('{count} purchase lines', { count: rows.length })}</span>
            <span className="tabular-nums">
              {t('Total')} <span className="ml-2 font-medium text-ink">{formatMMK(total)}</span>
            </span>
          </>
        } />
      

      <Drawer open={!!selected} onClose={() => setSelectedId(null)} eyebrow={t('Purchase {id}', { id: selected?.id ?? '' })} title={selMaterial?.name ?? ''}>
        {selected && summary &&
        <>
            <DetailGrid
            items={[
            { label: t('Date'), value: formatDate(selected.date) },
            { label: t('Raw Material ID'), value: selected.materialId },
            { label: t('Quantity'), value: `${formatNumber(selected.qty)} ${selMaterial?.unit ?? ''}`, numeric: true },
            { label: t('Unit price'), value: formatMMK(selected.unitPrice), numeric: true },
            { label: t('Line total'), value: formatMMK(selected.qty * selected.unitPrice), numeric: true },
            {
              label: t('On hand now'),
              value:
              <span className="inline-flex items-center gap-2">
                      {formatNumber(summary.onHand)} {selMaterial?.unit} <StatusPill status={stockStatus(summary.onHand)} />
                    </span>

            }]
            } />
          
            <DrawerSection title={t('All purchases of {name}', { name: selMaterial?.name ?? '' })} aside={t('{count} lines', { count: related.length })}>
              <DataTable compact columns={columns.filter((c) => c.key !== 'id' && c.key !== 'material')} rows={related} rowKey={(p) => p.id} />
            </DrawerSection>
          </>
        }
      </Drawer>

      <PrintPreview open={printOpen} onClose={() => setPrintOpen(false)} title={t('Procurement report')} subtitle={rangeLabel}>
        {search.trim() && <p className="text-[12px] text-subtle">{t('Search: “{q}”', { q: search.trim() })}</p>}
        <PrintTable
          rows={rows}
          rowKey={(p) => p.id}
          columns={[
          { key: 'd', header: t('Date'), render: (p) => formatDate(p.date) },
          { key: 'id', header: t('Raw Material ID'), render: (p) => p.materialId },
          { key: 'm', header: t('Material'), render: (p) => material(p.materialId)?.name ?? p.materialId },
          { key: 'q', header: t('Quantity'), align: 'right', render: (p) => `${formatNumber(p.qty)} ${material(p.materialId)?.unit ?? ''}` },
          { key: 'u', header: t('Unit price'), align: 'right', render: (p) => formatMMK(p.unitPrice) },
          { key: 't', header: t('Line total'), align: 'right', render: (p) => formatMMK(p.qty * p.unitPrice) }]
          }
          totals={[t('Total'), '', t('{count} lines', { count: rows.length }), qtyTotal, '', formatMMK(total)]} />
        
      </PrintPreview>
    </div>);

}