import React, { useMemo, useState } from 'react';
import { Printer, Wallet, TrendingUp, AlertTriangle } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { DateRangeFilter } from '../../components/ui/DateRangeFilter';
import { Chips } from '../../components/ui/Chips';
import { KpiCard } from '../../components/ui/KpiCard';
import { Card } from '../../components/ui/Card';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { DrawerSection } from '../../components/ui/DrawerSection';
import { DetailGrid } from '../../components/ui/DetailGrid';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { PeriodComparison } from '../../components/dashboard/PeriodComparison';
import { RevenueBars } from '../../components/dashboard/RevenueBars';
import { PrintPreview } from '../../components/print/PrintPreview';
import { PrintTable } from '../../components/print/PrintTable';
import { periodSummary, previousRange, productSales, type ProductSales, type ProductSalesLine } from '../../utils/finance';
import { TODAY, addDays, formatMMK, formatNumber, formatRange, monthRange } from '../../utils/format';

type Preset = 'month' | 'last30' | 'custom';

export function DashboardPage() {
  const { data } = useStore();
  const t = useT();
  const [preset, setPreset] = useState<Preset>('custom');
  const [start, setStart] = useState('2026-09-30');
  const [end, setEnd] = useState('2026-10-30');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [printOpen, setPrintOpen] = useState(false);

  function applyPreset(p: Preset) {
    setPreset(p);
    if (p === 'month') {
      const r = monthRange(TODAY);
      setStart(r.start);
      setEnd(r.end);
    } else if (p === 'last30') {
      setStart(addDays(TODAY, -29));
      setEnd(TODAY);
    }
  }

  const summary = useMemo(() => periodSummary(data, start, end), [data, start, end]);
  const prevRange = previousRange(start, end);
  const prev = useMemo(() => prevRange ? periodSummary(data, prevRange.start, prevRange.end) : null, [data, prevRange?.start, prevRange?.end]);
  const sales = useMemo(() => productSales(data, start, end).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue), [data, start, end]);
  const byRevenue = [...sales].sort((a, b) => b.revenue - a.revenue);
  const totalSales = sales.reduce((s, p) => s + p.revenue, 0);
  const selected = sales.find((s) => s.productId === selectedId) ?? null;
  const isDaily = !!start && start === end;
  const rangeLabel = formatRange(start, end, t('All dates'));

  const bestColumns: Column<ProductSales>[] = [
  { key: 'rank', header: '#', width: '48px', render: (r) => <span className="tabular-nums text-subtle">{sales.indexOf(r) + 1}</span> },
  { key: 'product', header: t('Product'), render: (r) => <span className="font-medium">{r.name}</span> },
  { key: 'qty', header: t('Quantity'), align: 'right', render: (r) => `${formatNumber(r.qty)} ${r.unit}` },
  { key: 'revenue', header: t('Revenue'), align: 'right', render: (r) => formatMMK(r.revenue) }];


  const lineColumns: Column<ProductSalesLine>[] = [
  { key: 'order', header: t('Order'), render: (l) => <span className="font-medium">{l.orderId}</span> },
  { key: 'customer', header: t('Customer'), render: (l) => l.customerName },
  { key: 'status', header: t('Status'), render: (l) => <StatusPill status={l.status} /> },
  { key: 'qty', header: t('Quantity'), align: 'right', render: (l) => formatNumber(l.qty) },
  { key: 'amount', header: t('Amount'), align: 'right', render: (l) => formatMMK(l.amount) }];


  const summaryRows = [
  { key: 'revenue', label: t('Revenue (payments received)'), current: summary.revenue, previous: prev?.revenue },
  { key: 'purchase', label: t('Purchase cost'), current: summary.purchaseCost, previous: prev?.purchaseCost },
  { key: 'raw', label: t('Raw-material wastage'), current: summary.rawDamage, previous: prev?.rawDamage },
  { key: 'qc', label: t('QC-failed cost'), current: summary.qcDamage, previous: prev?.qcDamage },
  { key: 'net', label: t('Net Profit'), current: summary.netProfit, previous: prev?.netProfit }];


  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Dashboard')}
        description={t('Revenue, profit and losses for the selected period, calculated from live records.')}
        actions={
        <Button icon={Printer} onClick={() => setPrintOpen(true)}>
            {t('Print')}
          </Button>
        } />
      
      <FilterBar
        trailing={prevRange && <span className="text-[12px] tabular-nums text-subtle">{t('Compared with {range}', { range: formatRange(prevRange.start, prevRange.end, '') })}</span>}>
        
        <Chips
          label={t('Period')}
          value={preset}
          onChange={(id) => applyPreset(id as Preset)}
          items={[
          { id: 'month', label: t('This month') },
          { id: 'last30', label: t('Last 30 days') },
          { id: 'custom', label: t('Custom') }]
          } />
        
        <DateRangeFilter
          start={start}
          end={end}
          onChange={(s, e) => {
            setPreset('custom');
            setStart(s);
            setEnd(e);
          }} />
        
      </FilterBar>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <KpiCard
          label={t('Daily / Period Revenue')}
          icon={Wallet}
          value={formatMMK(summary.revenue)}
          hint={
          <div className="space-y-0.5">
              <div>{t(isDaily ? 'Daily · {count} payments received' : 'Period · {count} payments received', { count: summary.paymentCount })}</div>
              <PeriodComparison current={summary.revenue} previous={prev?.revenue ?? null} higherIsBetter />
            </div>
          } />
        
        <KpiCard
          label={t('Net Profit')}
          icon={TrendingUp}
          value={formatMMK(summary.netProfit)}
          tone={summary.netProfit < 0 ? 'negative' : 'positive'}
          hint={
          <div className="space-y-0.5">
              <div>{t('Revenue − purchases {purchase} − damage {damage}', { purchase: formatMMK(summary.purchaseCost), damage: formatMMK(summary.damageCost) })}</div>
              <PeriodComparison current={summary.netProfit} previous={prev?.netProfit ?? null} higherIsBetter />
            </div>
          } />
        
        <KpiCard
          label={t('Damaged / Removed / Failed Cost')}
          icon={AlertTriangle}
          value={formatMMK(summary.damageCost)}
          tone={summary.damageCost > 0 ? 'warning' : 'default'}
          hint={
          <div className="space-y-0.5">
              <div>{t('Raw materials {raw} · QC failed {qc}', { raw: formatMMK(summary.rawDamage), qc: formatMMK(summary.qcDamage) })}</div>
              <PeriodComparison current={summary.damageCost} previous={prev?.damageCost ?? null} higherIsBetter={false} />
            </div>
          } />
        
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title={t('Best Sold Products')} description={t('Ranked by quantity collected in this period.')}>
          <DataTable compact columns={bestColumns} rows={sales} rowKey={(r) => r.productId} onRowClick={(r) => setSelectedId(r.productId)} />
        </Card>
        <Card title={t('Revenues in each product')} description={t('Cash received, allocated to invoiced products. Matches Period Revenue.')} actions={<span className="text-[13px] font-medium tabular-nums text-ink">{formatMMK(totalSales)}</span>}>
          <RevenueBars rows={byRevenue} onSelect={setSelectedId} />
        </Card>
      </div>

      <Drawer open={!!selected} onClose={() => setSelectedId(null)} eyebrow={t('Product sales')} title={selected?.name ?? ''}>
        {selected &&
        <>
            <DetailGrid
            items={[
            { label: t('Quantity'), value: `${formatNumber(selected.qty)} ${selected.unit}`, numeric: true },
            { label: t('Revenue'), value: formatMMK(selected.revenue), numeric: true },
            { label: t('Period'), value: rangeLabel },
            { label: t('Order lines'), value: selected.lines.length, numeric: true }]
            } />
          
            <DrawerSection title={t('Order lines')}>
              <DataTable compact columns={lineColumns} rows={selected.lines} rowKey={(l) => l.orderId} />
            </DrawerSection>
          </>
        }
      </Drawer>

      <PrintPreview open={printOpen} onClose={() => setPrintOpen(false)} title={t('Dashboard report')} subtitle={rangeLabel}>
        <section>
          <h3 className="mb-2 text-[13px] font-semibold">{t('Summary')}</h3>
          <PrintTable
            rows={summaryRows}
            rowKey={(r) => r.key}
            columns={[
            { key: 'label', header: t('Figure'), render: (r) => r.label },
            { key: 'cur', header: rangeLabel, align: 'right', render: (r) => formatMMK(r.current) },
            { key: 'prev', header: prevRange ? formatRange(prevRange.start, prevRange.end, '') : t('Previous period'), align: 'right', render: (r) => r.previous === undefined ? '—' : formatMMK(r.previous) }]
            } />
          
        </section>
        <section>
          <h3 className="mb-2 text-[13px] font-semibold">{t('Best Sold Products')}</h3>
          <PrintTable
            rows={sales}
            rowKey={(r) => r.productId}
            columns={[
            { key: 'rank', header: '#', render: (r) => sales.indexOf(r) + 1 },
            { key: 'p', header: t('Product'), render: (r) => r.name },
            { key: 'q', header: t('Quantity'), align: 'right', render: (r) => `${formatNumber(r.qty)} ${r.unit}` },
            { key: 'r', header: t('Revenue'), align: 'right', render: (r) => formatMMK(r.revenue) }]
            }
            totals={['', t('Total'), '', formatMMK(totalSales)]} />
          
        </section>
      </PrintPreview>
    </div>);

}