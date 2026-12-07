import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useCommercialActions } from '../../hooks/useCommercialActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { Tabs } from '../../components/ui/Tabs';
import { Chips } from '../../components/ui/Chips';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { RowActions } from '../../components/ui/RowActions';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { OrderDrawer } from '../../components/orders/OrderDrawer';
import { formatDate, formatMMK, matchesSearch } from '../../utils/format';
import { orderSummary, orderTotal } from '../../utils/orders';
import { invoiceStatus } from '../../utils/invoices';
import type { ProductShortage } from '../../utils/stock';
import type { Order } from '../../types/store';

export function OrdersPage() {
  const { data } = useStore();
  const { confirmOrder, packOrder, cancelOrder } = useCommercialActions();
  const t = useT();
  const navigate = useNavigate();
  const [tab, setTab] = useState('active');
  const [chip, setChip] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shortages, setShortages] = useState<ProductShortage[] | null>(null);

  const customerName = (id: string) => data.customers.find((c) => c.id === id)?.name ?? id;
  const active = data.orders.filter((o) => o.status === 'Draft' || o.status === 'Confirmed' || o.status === 'Packed');
  const records = data.orders.filter((o) => o.status === 'Invoiced' || o.status === 'Cancelled');
  const count = (s: string) => active.filter((o) => o.status === s).length;
  const rows = (tab === 'active' ? active.filter((o) => chip === 'all' || o.status === chip) : records).
  filter((o) => matchesSearch(search, o.id, customerName(o.customerId), orderSummary(o, data.products))).
  sort((a, b) => a.date === b.date ? b.id.localeCompare(a.id) : a.date < b.date ? 1 : -1);

  function openOrder(id: string) {
    setSelectedId(id);
    setShortages(null);
  }

  function handleConfirm(id: string) {
    const short = confirmOrder(id);
    if (short.length) {
      setSelectedId(id);
      setShortages(short);
    }
  }

  const base: Column<Order>[] = [
  { key: 'id', header: t('Order'), render: (o) => <span className="font-medium tabular-nums">{o.id}</span> },
  { key: 'date', header: t('Date'), render: (o) => <span className="tabular-nums">{formatDate(o.date)}</span> },
  { key: 'customer', header: t('Customer'), render: (o) => customerName(o.customerId) },
  { key: 'products', header: t('Products'), render: (o) => <span className="text-slate-600">{orderSummary(o, data.products)}</span> },
  { key: 'total', header: t('Total'), align: 'right', render: (o) => <span className="font-medium">{formatMMK(orderTotal(o))}</span> },
  { key: 'status', header: t('Status'), render: (o) => <StatusPill status={o.status} /> }];


  const activeColumns: Column<Order>[] = [
  ...base,
  {
    key: 'action',
    header: '',
    align: 'right',
    render: (o) =>
    <RowActions>
          {o.status === 'Draft' &&
      <Button size="sm" variant="secondary" onClick={() => handleConfirm(o.id)}>
              {t('Confirm')}
            </Button>
      }
          {o.status === 'Confirmed' &&
      <Button size="sm" variant="secondary" onClick={() => packOrder(o.id)}>
              {t('Mark packed')}
            </Button>
      }
          {(o.status === 'Draft' || o.status === 'Confirmed') &&
      <Button size="sm" variant="ghost" onClick={() => cancelOrder(o.id)}>
              {t('Cancel')}
            </Button>
      }
          {o.status === 'Packed' &&
      <Link to="/billing" className="inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:underline">
              {t('Ready to invoice')} <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
      }
        </RowActions>

  }];


  const recordColumns: Column<Order>[] = [
  ...base,
  {
    key: 'invoice',
    header: t('Invoice'),
    render: (o) => {
      const inv = data.invoices.find((i) => i.orderId === o.id);
      return inv ?
      <span className="inline-flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Link to={`/billing/invoices/${inv.id}`} className="tabular-nums text-brand hover:underline">
              {inv.id}
            </Link>
            <StatusPill status={invoiceStatus(inv)} />
          </span> :

      <span className="text-subtle">—</span>;

    }
  }];


  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Orders')}
        description={t('One order can contain one or more products.')}
        actions={
        <Button icon={Plus} onClick={() => navigate('/orders/new')}>
            {t('New Order')}
          </Button>
        } />
      
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
        { id: 'active', label: t('Active Orders'), count: active.length },
        { id: 'records', label: t('Orders Records'), count: records.length }]
        } />
      
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search order, customer or product')}>
        {tab === 'active' &&
        <Chips
          label={t('Order status')}
          value={chip}
          onChange={setChip}
          items={[
          { id: 'all', label: t('All'), count: active.length },
          { id: 'Draft', label: t('Draft'), count: count('Draft') },
          { id: 'Confirmed', label: t('Confirmed'), count: count('Confirmed') },
          { id: 'Packed', label: t('Packed'), count: count('Packed') }]
          } />

        }
      </FilterBar>
      <DataTable columns={tab === 'active' ? activeColumns : recordColumns} rows={rows} rowKey={(o) => o.id} onRowClick={(o) => openOrder(o.id)} />

      <OrderDrawer orderId={selectedId} initialShortages={shortages} onClose={() => setSelectedId(null)} />
    </div>);

}