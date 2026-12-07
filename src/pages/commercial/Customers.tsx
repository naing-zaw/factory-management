import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { CustomerDrawer, type CustomerDrawerState } from '../../components/customers/CustomerDrawer';
import { formatMMK, matchesSearch } from '../../utils/format';
import type { Customer } from '../../types/store';

export function CustomersPage() {
  const { data } = useStore();
  const t = useT();
  const [search, setSearch] = useState('');
  const [drawer, setDrawer] = useState<CustomerDrawerState>(null);

  const ordersFor = (id: string) => data.orders.filter((o) => o.customerId === id);
  const invoicedFor = (id: string) => data.invoices.filter((i) => i.customer.id === id).reduce((s, i) => s + i.total, 0);
  const rows = data.customers.filter((c) => matchesSearch(search, c.id, c.name, c.type, t(c.type), c.email, c.phone, c.address));

  const columns: Column<Customer>[] = [
  { key: 'id', header: 'ID', render: (c) => <span className="tabular-nums text-subtle">{c.id}</span> },
  { key: 'name', header: t('Name'), render: (c) => <span className="font-medium">{c.name}</span> },
  { key: 'type', header: t('Customer type'), render: (c) => <span className="text-slate-700">{t(c.type)}</span> },
  { key: 'email', header: t('Email'), render: (c) => c.email || '—' },
  { key: 'phone', header: t('Phone'), render: (c) => <span className="tabular-nums">{c.phone || '—'}</span> },
  { key: 'address', header: t('Address'), render: (c) => c.address || '—' },
  { key: 'orders', header: t('Orders'), align: 'right', render: (c) => ordersFor(c.id).length },
  { key: 'billed', header: t('Invoiced'), align: 'right', render: (c) => formatMMK(invoicedFor(c.id)) }];


  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Customers')}
        description={t('Retail, wholesale and distributor accounts with their orders and invoices.')}
        actions={
        <Button icon={UserPlus} onClick={() => setDrawer({ mode: 'new' })}>
            {t('Add customer')}
          </Button>
        } />
      
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search name, phone or address')} />
      <DataTable columns={columns} rows={rows} rowKey={(c) => c.id} onRowClick={(c) => setDrawer({ mode: 'view', id: c.id })} />
      <CustomerDrawer state={drawer} onChange={setDrawer} />
    </div>);

}