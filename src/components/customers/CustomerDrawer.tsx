import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useCommercialActions, type CustomerInput } from '../../hooks/useCommercialActions';
import { useT } from '../../hooks/useT';
import { Drawer } from '../ui/Drawer';
import { DrawerSection } from '../ui/DrawerSection';
import { DetailGrid } from '../ui/DetailGrid';
import { DataTable } from '../ui/DataTable';
import { StatusPill } from '../ui/StatusPill';
import { Button } from '../ui/Button';
import { InlineError } from '../ui/InlineError';
import { TextField } from '../ui/TextField';
import { SelectField } from '../ui/SelectField';
import { customerTypeOptions } from '../../data/options';
import { formatDate, formatMMK } from '../../utils/format';
import { orderSummary, orderTotal } from '../../utils/orders';
import { balanceDue, invoiceStatus } from '../../utils/invoices';
import { nextSeqId } from '../../utils/ids';
import type { CustomerType } from '../../types/store';

export type CustomerDrawerState = {mode: 'new';} | {mode: 'view' | 'edit';id: string;} | null;

const EMPTY: CustomerInput = { name: '', type: 'retail', email: '', phone: '', address: '' };

export function CustomerDrawer({ state, onChange }: {state: CustomerDrawerState;onChange: (s: CustomerDrawerState) => void;}) {
  const { data } = useStore();
  const { addCustomer, updateCustomer } = useCommercialActions();
  const t = useT();
  const [form, setForm] = useState<CustomerInput>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const customer = state && state.mode !== 'new' ? data.customers.find((c) => c.id === state.id) ?? null : null;
  const editing = state?.mode === 'new' || state?.mode === 'edit';

  useEffect(() => {
    setError(null);
    if (state?.mode === 'new') setForm(EMPTY);else
    if (state?.mode === 'edit' && customer) setForm({ name: customer.name, type: customer.type, email: customer.email, phone: customer.phone, address: customer.address });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.mode, state && 'id' in state ? state.id : '']);

  const orders = customer ? data.orders.filter((o) => o.customerId === customer.id) : [];
  const invoices = customer ? data.invoices.filter((i) => i.customer.id === customer.id) : [];

  function save() {
    if (!form.name.trim()) return setError(t('Name is required'));
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError(t('Enter a valid email address or leave it empty'));
    const input = { ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), address: form.address.trim() };
    if (state?.mode === 'new') {
      const id = addCustomer(input);
      onChange({ mode: 'view', id });
    } else if (customer) {
      updateCustomer(customer.id, input);
      onChange({ mode: 'view', id: customer.id });
    }
  }

  const title = state?.mode === 'new' ? t('Add customer') : customer?.name ?? '';
  const eyebrow = state?.mode === 'new' ? t('Customer {id}', { id: nextSeqId(data.customers.map((c) => c.id), 'C', 3) }) : t('Customer {id}', { id: customer?.id ?? '' });

  return (
    <Drawer
      open={!!state && (state.mode === 'new' || !!customer)}
      onClose={() => onChange(null)}
      eyebrow={eyebrow}
      title={title}
      footer={
      editing ?
      <>
            <Button variant="secondary" onClick={() => state?.mode === 'edit' && customer ? onChange({ mode: 'view', id: customer.id }) : onChange(null)}>
              {t('Cancel')}
            </Button>
            <Button onClick={save}>{t('Save')}</Button>
          </> :

      customer &&
      <Button variant="secondary" icon={Pencil} onClick={() => onChange({ mode: 'edit', id: customer.id })}>
              {t('Edit')}
            </Button>


      }>
      
      {editing ?
      <div className="space-y-3">
          <TextField label={t('Name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
          <SelectField
          label={t('Customer type')}
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value as CustomerType })}
          options={customerTypeOptions.map((o) => ({ value: o, label: t(o) }))} />
        
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField label={t('Email (optional)')} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <TextField label={t('Phone (optional)')} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <TextField label={t('Address')} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {error && <InlineError>{error}</InlineError>}
        </div> :

      customer &&
      <>
            <DetailGrid
          items={[
          { label: t('Customer type'), value: t(customer.type) },
          { label: t('Phone'), value: customer.phone || '—' },
          { label: t('Email'), value: customer.email || '—' },
          { label: t('Address'), value: customer.address || '—' }]
          } />
        
            <DrawerSection title={t('Orders')} aside={String(orders.length)}>
              <DataTable
            compact
            rows={orders}
            rowKey={(o) => o.id}
            emptyText={t('No orders yet')}
            columns={[
            { key: 'id', header: t('Order'), render: (o) => <span className="font-medium">{o.id}</span> },
            { key: 'p', header: t('Products'), render: (o) => <span className="text-slate-600">{orderSummary(o, data.products)}</span> },
            { key: 's', header: t('Status'), render: (o) => <StatusPill status={o.status} /> },
            { key: 't', header: t('Total'), align: 'right', render: (o) => formatMMK(orderTotal(o)) }]
            } />
          
            </DrawerSection>
            <DrawerSection title={t('Invoices')} aside={String(invoices.length)}>
              <DataTable
            compact
            rows={invoices}
            rowKey={(i) => i.id}
            emptyText={t('No invoices yet')}
            columns={[
            {
              key: 'id',
              header: t('Invoice'),
              render: (i) =>
              <Link to={`/billing/invoices/${i.id}`} className="font-medium text-brand hover:underline">
                        {i.id}
                      </Link>

            },
            { key: 'd', header: t('Issued'), render: (i) => formatDate(i.date) },
            { key: 's', header: t('Status'), render: (i) => <StatusPill status={invoiceStatus(i)} /> },
            { key: 'b', header: t('Balance'), align: 'right', render: (i) => formatMMK(balanceDue(i)) }]
            } />
          
            </DrawerSection>
          </>

      }
    </Drawer>);

}