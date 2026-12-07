import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, PackageCheck, XCircle, FileText } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useCommercialActions } from '../../hooks/useCommercialActions';
import { useT } from '../../hooks/useT';
import { Drawer } from '../ui/Drawer';
import { DrawerSection } from '../ui/DrawerSection';
import { DetailGrid } from '../ui/DetailGrid';
import { DataTable } from '../ui/DataTable';
import { StatusPill } from '../ui/StatusPill';
import { Button } from '../ui/Button';
import { InlineError } from '../ui/InlineError';
import { formatDate, formatMMK, formatNumber } from '../../utils/format';
import { orderTotal } from '../../utils/orders';
import { productStock, type ProductShortage } from '../../utils/stock';
import { invoiceStatus } from '../../utils/invoices';
import type { OrderStatus } from '../../types/store';

interface OrderDrawerProps {
  orderId: string | null;
  initialShortages?: ProductShortage[] | null;
  onClose: () => void;
}

const IMPACT: Record<OrderStatus, string> = {
  Draft: 'Not reserved yet',
  Confirmed: 'Reserved',
  Packed: 'Removed from stock',
  Invoiced: 'Shipped',
  Cancelled: 'Released'
};

export function OrderDrawer({ orderId, initialShortages, onClose }: OrderDrawerProps) {
  const { data } = useStore();
  const { confirmOrder, packOrder, cancelOrder } = useCommercialActions();
  const t = useT();
  const [shortages, setShortages] = useState<ProductShortage[] | null>(null);
  const order = data.orders.find((o) => o.id === orderId) ?? null;
  const customer = order ? data.customers.find((c) => c.id === order.customerId) : undefined;
  const invoice = order ? data.invoices.find((i) => i.orderId === order.id) : undefined;
  const product = (id: string) => data.products.find((p) => p.id === id);

  useEffect(() => setShortages(initialShortages ?? null), [orderId, initialShortages]);

  function confirm() {
    if (!order) return;
    const short = confirmOrder(order.id);
    setShortages(short.length ? short : null);
  }

  const impactRows = order ?
  Array.from(new Set(order.lines.map((l) => l.productId))).map((pid) => ({
    productId: pid,
    qty: order.lines.filter((l) => l.productId === pid).reduce((s, l) => s + l.qty, 0),
    available: productStock(data, pid).available
  })) :
  [];

  let footer: React.ReactNode;
  if (order?.status === 'Draft' || order?.status === 'Confirmed') {
    footer =
    <>
        <Button variant="danger" icon={XCircle} onClick={() => cancelOrder(order.id)}>
          {t('Cancel order')}
        </Button>
        {order.status === 'Draft' ?
      <Button icon={CheckCircle2} onClick={confirm}>
            {t('Confirm')}
          </Button> :

      <Button icon={PackageCheck} onClick={() => packOrder(order.id)}>
            {t('Mark packed')}
          </Button>
      }
      </>;

  } else if (order?.status === 'Packed') {
    footer =
    <Link to="/billing" className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-3.5 text-sm font-medium text-white hover:bg-brand-hover">
        <FileText size={16} aria-hidden="true" />
        {t('Invoice in Billing')}
      </Link>;

  }

  return (
    <Drawer open={!!order} onClose={onClose} eyebrow={t('Sales order')} title={order?.id ?? ''} meta={order && <StatusPill status={order.status} />} footer={footer}>
      {order &&
      <>
          {shortages && shortages.length > 0 && order.status === 'Draft' &&
        <InlineError>
              <p className="font-medium">{t('Not enough finished stock. The order stays in Draft.')}</p>
              <ul className="mt-1.5 space-y-0.5">
                {shortages.map((s) =>
            <li key={s.productId} className="tabular-nums">
                    {t('{name}: needs {needed}, available {available}', { name: s.name, needed: s.needed, available: formatNumber(s.available) })}
                  </li>
            )}
              </ul>
            </InlineError>
        }

          <DetailGrid
          items={[
          { label: t('Customer'), value: customer?.name ?? order.customerId },
          { label: t('Order date'), value: formatDate(order.date) },
          { label: t('Customer type'), value: customer ? t(customer.type) : '—' },
          { label: t('Total'), value: formatMMK(orderTotal(order)), numeric: true }]
          } />
        

          <DrawerSection title={t('Product lines')} aside={String(order.lines.length)}>
            <DataTable
            compact
            rows={order.lines.map((l, i) => ({ ...l, key: `${l.productId}-${i}` }))}
            rowKey={(l) => l.key}
            columns={[
            { key: 'p', header: t('Product'), render: (l) => <span className="font-medium">{product(l.productId)?.name ?? l.productId}</span> },
            { key: 'q', header: t('Quantity'), align: 'right', render: (l) => `${l.qty} ${product(l.productId)?.unit ?? ''}` },
            { key: 'u', header: t('Unit price'), align: 'right', render: (l) => formatMMK(l.unitPrice) },
            { key: 't', header: t('Line total'), align: 'right', render: (l) => formatMMK(l.qty * l.unitPrice) }]
            }
            footer={
            <>
                  <span>{t('Subtotal')}</span>
                  <span className="font-medium tabular-nums text-ink">{formatMMK(orderTotal(order))}</span>
                </>
            } />
          
          </DrawerSection>

          <DrawerSection title={t('Stock impact')} aside={t(IMPACT[order.status])}>
            <DataTable
            compact
            rows={impactRows}
            rowKey={(r) => r.productId}
            columns={[
            { key: 'p', header: t('Product'), render: (r) => product(r.productId)?.name ?? r.productId },
            { key: 'q', header: t('This order'), align: 'right', render: (r) => r.qty },
            { key: 'a', header: t('Available now'), align: 'right', render: (r) => <span className={r.available < 0 ? 'text-red-700' : ''}>{formatNumber(r.available)}</span> },
            {
              key: 'after',
              header: order.status === 'Draft' ? t('After confirm') : t('Effect'),
              align: 'right',
              render: (r) =>
              order.status === 'Draft' ?
              <span className={r.available - r.qty < 0 ? 'font-medium text-red-700' : ''}>{formatNumber(r.available - r.qty)}</span> :

              <span className="text-subtle">{t(IMPACT[order.status])}</span>

            }]
            } />
          
          </DrawerSection>

          <DrawerSection title={t('Invoice')}>
            {invoice ?
          <div className="flex items-center justify-between rounded-[10px] border border-line px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Link to={`/billing/invoices/${invoice.id}`} className="text-sm font-medium text-brand hover:underline">
                    {invoice.id}
                  </Link>
                  <StatusPill status={invoiceStatus(invoice)} />
                </div>
                <span className="text-sm tabular-nums">{formatMMK(invoice.total)}</span>
              </div> :

          <p className="rounded-[10px] border border-line px-3.5 py-2.5 text-[13px] text-subtle">
                {order.status === 'Packed' ? t('Packed and ready to invoice in Billing.') : order.status === 'Cancelled' ? t('Cancelled orders are not invoiced.') : t('An invoice can be created once the order is packed.')}
              </p>
          }
          </DrawerSection>
        </>
      }
    </Drawer>);

}