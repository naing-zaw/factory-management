import { useCommit } from './useCommit';
import { TODAY, TODAY_MMDD, formatMMK, mmdd } from '../utils/format';
import { nextSeqId } from '../utils/ids';
import { orderTotal } from '../utils/orders';
import { orderShortages, type ProductShortage } from '../utils/stock';
import type { Customer, CustomerType, Invoice, Order, OrderLine, PaymentMethod } from '../types/store';

export interface CustomerInput {
  name: string;
  type: CustomerType;
  email: string;
  phone: string;
  address: string;
}

export function useCommercialActions() {
  const { data, commit, t } = useCommit();
  const customerName = (id: string) => data.customers.find((c) => c.id === id)?.name ?? id;

  function addCustomer(input: CustomerInput): string {
    const customer: Customer = { id: nextSeqId(data.customers.map((c) => c.id), 'C', 3), ...input };
    commit((d) => ({ ...d, customers: [...d.customers, customer] }), 'Customer added', { key: '{id} {name} ({type})', params: { id: customer.id, name: customer.name, type: customer.type } }, t('{name} added to customers', { name: customer.name }));
    return customer.id;
  }

  function updateCustomer(id: string, input: CustomerInput) {
    commit((d) => ({ ...d, customers: d.customers.map((c) => c.id === id ? { ...c, ...input } : c) }), 'Customer updated', { key: '{id} {name}', params: { id, name: input.name } }, t('{name} updated', { name: input.name }));
  }

  function createOrder(input: {customerId: string;date: string;lines: OrderLine[];}): string {
    const order: Order = { id: nextSeqId(data.orders.map((o) => o.id), `SO-${mmdd(input.date)}-`, 3), date: input.date, customerId: input.customerId, status: 'Draft', lines: input.lines };
    commit(
      (d) => ({ ...d, orders: [order, ...d.orders] }),
      'Order created',
      { key: '{id} for {name} · {count} lines · {total}', params: { id: order.id, name: customerName(order.customerId), count: order.lines.length, total: formatMMK(orderTotal(order)) } },
      t('Draft order {id} saved', { id: order.id })
    );
    return order.id;
  }

  /** Returns short products when blocked; empty means the order is now Confirmed. */
  function confirmOrder(orderId: string): ProductShortage[] {
    const order = data.orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'Draft') return [];
    const short = orderShortages(data, order);
    if (short.length) return short;
    commit(
      (d) => ({ ...d, orders: d.orders.map((o) => o.id === orderId ? { ...o, status: 'Confirmed' as const } : o) }),
      'Order confirmed',
      { key: '{id} for {name} · stock reserved', params: { id: order.id, name: customerName(order.customerId) } },
      t('{id} confirmed · stock reserved', { id: order.id })
    );
    return [];
  }

  function packOrder(orderId: string) {
    const order = data.orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'Confirmed') return;
    commit(
      (d) => ({ ...d, orders: d.orders.map((o) => o.id === orderId ? { ...o, status: 'Packed' as const } : o) }),
      'Order packed',
      { key: '{id} for {name}', params: { id: order.id, name: customerName(order.customerId) } },
      t('{id} packed', { id: order.id })
    );
  }

  function cancelOrder(orderId: string) {
    const order = data.orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'Draft' && order.status !== 'Confirmed') return;
    const released = order.status === 'Confirmed';
    commit(
      (d) => ({ ...d, orders: d.orders.map((o) => o.id === orderId ? { ...o, status: 'Cancelled' as const } : o) }),
      'Order cancelled',
      released
        ? { key: '{id} for {name} · reservation released', params: { id: order.id, name: customerName(order.customerId) } }
        : { key: '{id} for {name}', params: { id: order.id, name: customerName(order.customerId) } },
      released ? t('{id} cancelled · reservation released', { id: order.id }) : t('{id} cancelled', { id: order.id })
    );
  }

  function createInvoice(orderId: string): string | null {
    const order = data.orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'Packed' || data.invoices.some((i) => i.orderId === orderId)) return null;
    const customer = data.customers.find((c) => c.id === order.customerId);
    const invoice: Invoice = {
      id: nextSeqId(data.invoices.map((i) => i.id), `INV-${TODAY_MMDD}-`, 3),
      orderId,
      date: TODAY,
      customer: { id: order.customerId, name: customer?.name ?? order.customerId, address: customer?.address ?? '', phone: customer?.phone ?? '' },
      lines: order.lines.map((l) => {
        const p = data.products.find((x) => x.id === l.productId);
        return { productId: l.productId, name: p?.name ?? l.productId, unit: p?.unit ?? '', qty: l.qty, unitPrice: l.unitPrice };
      }),
      total: orderTotal(order),
      payments: []
    };
    commit(
      (d) => ({ ...d, invoices: [invoice, ...d.invoices], orders: d.orders.map((o) => o.id === orderId ? { ...o, status: 'Invoiced' as const } : o) }),
      'Invoice created',
      { key: '{id} for {order} · {name} · {total}', params: { id: invoice.id, order: order.id, name: invoice.customer.name, total: formatMMK(invoice.total) } },
      t('Invoice {id} created', { id: invoice.id })
    );
    return invoice.id;
  }

  function recordPayment(invoiceId: string, input: {amount: number;date: string;method: PaymentMethod;}) {
    const invoice = data.invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;
    const payment = { id: nextSeqId(data.invoices.flatMap((i) => i.payments.map((p) => p.id)), 'PAY-', 4), ...input };
    commit(
      (d) => ({ ...d, invoices: d.invoices.map((i) => i.id === invoiceId ? { ...i, payments: [...i.payments, payment] } : i) }),
      'Payment received',
      { key: '{id} · {amount} {method}', params: { id: invoice.id, amount: formatMMK(input.amount), method: input.method } },
      t('Payment of {amount} recorded', { amount: formatMMK(input.amount) })
    );
  }

  return { addCustomer, updateCustomer, createOrder, confirmOrder, packOrder, cancelOrder, createInvoice, recordPayment };
}