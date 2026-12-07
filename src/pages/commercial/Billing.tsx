import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle2, FileText } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useCommercialActions } from '../../hooks/useCommercialActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { Tabs } from '../../components/ui/Tabs';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { RowActions } from '../../components/ui/RowActions';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { OrderDrawer } from '../../components/orders/OrderDrawer';
import { formatDate, formatMMK, matchesSearch } from '../../utils/format';
import { orderSummary, orderTotal } from '../../utils/orders';
import { balanceDue, invoiceStatus, paidAmount } from '../../utils/invoices';
import type { Invoice, Order } from '../../types/store';

export function BillingPage() {
  const { data } = useStore();
  const { createInvoice } = useCommercialActions();
  const t = useT();
  const navigate = useNavigate();
  const [tab, setTab] = useState('ready');
  const [search, setSearch] = useState('');
  const [orderId, setOrderId] = useState<string | null>(null);

  const customerName = (id: string) => data.customers.find((c) => c.id === id)?.name ?? id;
  const ready = data.orders.filter((o) => o.status === 'Packed' && !data.invoices.some((i) => i.orderId === o.id));
  const open = data.invoices.filter((i) => invoiceStatus(i) !== 'Paid');
  const settled = data.invoices.filter((i) => invoiceStatus(i) === 'Paid');
  const outstanding = open.reduce((s, i) => s + balanceDue(i), 0);
  const collected = data.invoices.reduce((s, i) => s + paidAmount(i), 0);

  const readyRows = ready.filter((o) => matchesSearch(search, o.id, customerName(o.customerId)));
  const invoiceRows = data.invoices.
  filter((i) => matchesSearch(search, i.id, i.orderId, i.customer.name, invoiceStatus(i))).
  sort((a, b) => a.date === b.date ? b.id.localeCompare(a.id) : a.date < b.date ? 1 : -1);

  const readyColumns: Column<Order>[] = [
  { key: 'id', header: t('Order'), render: (o) => <span className="font-medium tabular-nums">{o.id}</span> },
  { key: 'date', header: t('Date'), render: (o) => <span className="tabular-nums">{formatDate(o.date)}</span> },
  { key: 'customer', header: t('Customer'), render: (o) => customerName(o.customerId) },
  { key: 'products', header: t('Products'), render: (o) => <span className="text-slate-600">{orderSummary(o, data.products)}</span> },
  { key: 'status', header: t('Status'), render: (o) => <StatusPill status={o.status} /> },
  { key: 'total', header: t('Total'), align: 'right', render: (o) => <span className="font-medium">{formatMMK(orderTotal(o))}</span> },
  {
    key: 'action',
    header: '',
    align: 'right',
    render: (o) =>
    <RowActions>
          <Button size="sm" variant="secondary" icon={FileText} onClick={() => createInvoice(o.id)}>
            {t('Create invoice')}
          </Button>
        </RowActions>

  }];


  const invoiceColumns: Column<Invoice>[] = [
  { key: 'id', header: t('Invoice no.'), render: (i) => <span className="font-medium tabular-nums">{i.id}</span> },
  { key: 'customer', header: t('Customer'), render: (i) => i.customer.name },
  { key: 'date', header: t('Issued'), render: (i) => <span className="tabular-nums">{formatDate(i.date)}</span> },
  { key: 'total', header: t('Total'), align: 'right', render: (i) => formatMMK(i.total) },
  { key: 'paid', header: t('Paid'), align: 'right', render: (i) => formatMMK(paidAmount(i)) },
  { key: 'balance', header: t('Balance'), align: 'right', render: (i) => <span className={balanceDue(i) > 0 ? 'font-medium' : 'text-subtle'}>{formatMMK(balanceDue(i))}</span> },
  { key: 'status', header: t('Status'), render: (i) => <StatusPill status={invoiceStatus(i)} /> }];


  return (
    <div className="space-y-5">
      <PageHeader title={t('Billing')} description={t('Invoices, payments and receipts.')} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <KpiCard
          label={t('Unpaid invoices')}
          icon={Clock}
          value={formatMMK(outstanding)}
          tone={outstanding ? 'warning' : 'default'}
          hint={t('{count} invoices with a balance due', { count: open.length })} />
        
        <KpiCard label={t('Paid invoices')} icon={CheckCircle2} value={formatMMK(collected)} hint={t('{count} invoices fully paid · all payments received', { count: settled.length })} />
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
        { id: 'ready', label: t('Ready to Invoice'), count: ready.length },
        { id: 'invoices', label: t('Invoices'), count: data.invoices.length }]
        } />
      
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search invoice, order or customer')} />
      {tab === 'ready' ?
      <DataTable columns={readyColumns} rows={readyRows} rowKey={(o) => o.id} onRowClick={(o) => setOrderId(o.id)} /> :

      <DataTable columns={invoiceColumns} rows={invoiceRows} rowKey={(i) => i.id} onRowClick={(i) => navigate(`/billing/invoices/${i.id}`)} />
      }
      <OrderDrawer orderId={orderId} onClose={() => setOrderId(null)} />
    </div>);

}