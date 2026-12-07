import React, { useMemo, useState } from 'react';
import { Boxes, AlertTriangle, PackageX, Printer } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { KpiCard } from '../../components/ui/KpiCard';
import { Chips } from '../../components/ui/Chips';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { DrawerSection } from '../../components/ui/DrawerSection';
import { DetailGrid } from '../../components/ui/DetailGrid';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { PrintPreview } from '../../components/print/PrintPreview';
import { PrintTable } from '../../components/print/PrintTable';
import { TODAY, formatDate, formatMMK, formatNumber, matchesSearch } from '../../utils/format';
import { LOW_STOCK_THRESHOLD, latestPrice, materialSummary, materialUsage, stockStatus, type StockStatus } from '../../utils/stock';
import type { Material } from '../../types/store';

interface MaterialRow extends Material {
  onHand: number;
  status: StockStatus;
  price: number;
  value: number;
}

export function InventoryPage() {
  const { data } = useStore();
  const t = useT();
  const [search, setSearch] = useState('');
  const [chip, setChip] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [printOpen, setPrintOpen] = useState(false);

  const all: MaterialRow[] = useMemo(
    () =>
    data.materials.map((m) => {
      const { onHand } = materialSummary(data, m.id);
      const price = latestPrice(data, m.id);
      return { ...m, onHand, status: stockStatus(onHand), price, value: Math.max(0, onHand) * price };
    }),
    [data]
  );
  const lowCount = all.filter((r) => r.status === 'Low stock').length;
  const outCount = all.filter((r) => r.status === 'Out of stock').length;
  const rows = all.filter((r) => chip === 'all' || r.status !== 'In stock').filter((r) => matchesSearch(search, r.id, r.name, r.unit));
  const totalValue = rows.reduce((s, r) => s + r.value, 0);
  const selected = all.find((r) => r.id === selectedId) ?? null;

  const columns: Column<MaterialRow>[] = [
  { key: 'id', header: 'ID', render: (r) => <span className="tabular-nums text-subtle">{r.id}</span> },
  { key: 'name', header: t('Material'), render: (r) => <span className="font-medium">{r.name}</span> },
  { key: 'unit', header: t('Unit'), render: (r) => r.unit },
  { key: 'onHand', header: t('On hand'), align: 'right', render: (r) => <span className="font-medium">{formatNumber(r.onHand)}</span> },
  { key: 'status', header: t('Status'), render: (r) => <StatusPill status={r.status} /> },
  { key: 'price', header: t('Latest price'), align: 'right', render: (r) => formatMMK(r.price) },
  { key: 'value', header: t('Stock value'), align: 'right', render: (r) => formatMMK(r.value) }];


  const summary = selected ? materialSummary(data, selected.id) : null;
  const usage = selected ? materialUsage(data, selected.id) : [];
  const purchases = selected ? data.purchases.filter((p) => p.materialId === selected.id).sort((a, b) => a.date < b.date ? 1 : -1) : [];
  const waste = selected ? data.wastage.filter((w) => w.kind === 'raw' && w.materialId === selected.id) : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Inventory')}
        description={t('Raw-material stock derived from purchases, batch consumption and wastage.')}
        actions={
        <Button icon={Printer} onClick={() => setPrintOpen(true)}>
            {t('Print')}
          </Button>
        } />
      

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <KpiCard label={t('Total raw materials')} icon={Boxes} value={String(all.length)} hint={t('Stock value {amount}', { amount: formatMMK(all.reduce((s, r) => s + r.value, 0)) })} />
        <KpiCard label={t('Low stock (< {n})', { n: LOW_STOCK_THRESHOLD })} icon={AlertTriangle} value={String(lowCount)} tone={lowCount ? 'warning' : 'default'} hint={t('Above 0 and below threshold')} />
        <KpiCard label={t('Out of stock')} icon={PackageX} value={String(outCount)} tone={outCount ? 'negative' : 'default'} hint={t('Nothing left on hand')} />
      </div>

      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search material or ID')}>
        <Chips
          label={t('Stock filter')}
          value={chip}
          onChange={setChip}
          items={[
          { id: 'all', label: t('All'), count: all.length },
          { id: 'low', label: t('Low / Out of stock'), count: lowCount + outCount }]
          } />
        
      </FilterBar>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        onRowClick={(r) => setSelectedId(r.id)}
        footer={
        <>
            <span className="tabular-nums">{t('{count} materials', { count: rows.length })}</span>
            <span className="tabular-nums">
              {t('Stock value')} <span className="ml-2 font-medium text-ink">{formatMMK(totalValue)}</span>
            </span>
          </>
        } />
      

      <Drawer open={!!selected} onClose={() => setSelectedId(null)} eyebrow={t('Raw material {id}', { id: selected?.id ?? '' })} title={selected?.name ?? ''} meta={selected && <StatusPill status={selected.status} />}>
        {selected && summary &&
        <>
            <DetailGrid
            items={[
            { label: t('Purchased'), value: `${formatNumber(summary.purchased)} ${selected.unit}`, numeric: true },
            { label: t('Consumed by batches'), value: `− ${formatNumber(summary.consumed)} ${selected.unit}`, numeric: true },
            { label: t('Wastage'), value: `− ${formatNumber(summary.wasted)} ${selected.unit}`, numeric: true },
            { label: t('On hand'), value: `${formatNumber(summary.onHand)} ${selected.unit}`, numeric: true },
            { label: t('Latest price'), value: formatMMK(selected.price), numeric: true },
            { label: t('Stock value'), value: formatMMK(selected.value), numeric: true }]
            } />
          
            <DrawerSection title={t('Purchase history')} aside={t('{count} lines', { count: purchases.length })}>
              <DataTable
              compact
              rows={purchases}
              rowKey={(p) => p.id}
              emptyText={t('No purchases recorded')}
              columns={[
              { key: 'date', header: t('Date'), render: (p) => formatDate(p.date) },
              { key: 'qty', header: t('Quantity'), align: 'right', render: (p) => formatNumber(p.qty) },
              { key: 'price', header: t('Unit price'), align: 'right', render: (p) => formatMMK(p.unitPrice) },
              { key: 'total', header: t('Line total'), align: 'right', render: (p) => formatMMK(p.qty * p.unitPrice) }]
              } />
            
            </DrawerSection>
            <DrawerSection title={t('Consumed by batches')}>
              <DataTable
              compact
              rows={usage}
              rowKey={(u) => u.batch.id}
              emptyText={t('No batch has drawn this material')}
              columns={[
              { key: 'batch', header: t('Batch'), render: (u) => <span className="tabular-nums">{u.batch.id}</span> },
              { key: 'product', header: t('Product'), render: (u) => u.product?.name ?? '—' },
              { key: 'status', header: t('Status'), render: (u) => <StatusPill status={u.batch.status} /> },
              { key: 'qty', header: t('Used'), align: 'right', render: (u) => formatNumber(u.qty) }]
              } />
            
            </DrawerSection>
            <DrawerSection title={t('Raw-material wastage')}>
              <DataTable
              compact
              rows={waste}
              rowKey={(w) => w.id}
              emptyText={t('No wastage recorded')}
              columns={[
              { key: 'date', header: t('Date'), render: (w) => formatDate(w.date) },
              { key: 'user', header: t('User'), render: (w) => w.user },
              { key: 'qty', header: t('Quantity'), align: 'right', render: (w) => formatNumber(w.qty) },
              { key: 'cost', header: t('Cost'), align: 'right', render: (w) => formatMMK(w.cost) }]
              } />
            
            </DrawerSection>
          </>
        }
      </Drawer>

      <PrintPreview open={printOpen} onClose={() => setPrintOpen(false)} title={t('Inventory report')} subtitle={t('Stock as of {date}', { date: formatDate(TODAY) })}>
        <PrintTable
          rows={rows}
          rowKey={(r) => r.id}
          columns={[
          { key: 'id', header: 'ID', render: (r) => r.id },
          { key: 'n', header: t('Material'), render: (r) => r.name },
          { key: 'o', header: t('On hand'), align: 'right', render: (r) => `${formatNumber(r.onHand)} ${r.unit}` },
          { key: 's', header: t('Status'), render: (r) => t(r.status) },
          { key: 'p', header: t('Latest price'), align: 'right', render: (r) => formatMMK(r.price) },
          { key: 'v', header: t('Stock value'), align: 'right', render: (r) => formatMMK(r.value) }]
          }
          totals={[t('Total'), '', '', '', '', formatMMK(totalValue)]} />
        
      </PrintPreview>
    </div>);

}