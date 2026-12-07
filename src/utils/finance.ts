import type { OrderStatus, StoreData } from '../types/store';
import { addDays, daysInclusive, inRange } from './format';
import { round } from './stock';

export function periodSummary(data: StoreData, start: string, end: string) {
  const payments = data.invoices.flatMap((i) => i.payments).filter((p) => inRange(p.date, start, end));
  const revenue = payments.reduce((s, p) => s + p.amount, 0);
  const purchaseCost = data.purchases.filter((p) => inRange(p.date, start, end)).reduce((s, p) => s + p.qty * p.unitPrice, 0);
  const inPeriod = data.wastage.filter((w) => inRange(w.date, start, end));
  const rawDamage = inPeriod.filter((w) => w.kind === 'raw').reduce((s, w) => s + w.cost, 0);
  const qcDamage = inPeriod.filter((w) => w.kind === 'qc').reduce((s, w) => s + w.cost, 0);
  const damageCost = rawDamage + qcDamage;
  return { revenue, paymentCount: payments.length, purchaseCost, rawDamage, qcDamage, damageCost, netProfit: revenue - purchaseCost - damageCost };
}

export function previousRange(start: string, end: string): {start: string;end: string;} | null {
  if (!start || !end || start > end) return null;
  const len = daysInclusive(start, end);
  const prevEnd = addDays(start, -1);
  return { start: addDays(prevEnd, -(len - 1)), end: prevEnd };
}

export function pctChange(curr: number, prev: number): number | null {
  if (prev === 0) return null;
  return (curr - prev) / Math.abs(prev) * 100;
}

export interface ProductSalesLine {
  orderId: string;
  customerName: string;
  status: OrderStatus;
  date: string;
  qty: number;
  amount: number;
}

export interface ProductSales {
  productId: string;
  name: string;
  unit: string;
  qty: number;
  revenue: number;
  lines: ProductSalesLine[];
}

/**
 * Cash collected in the date range, allocated across each invoice's lines.
 * The sum of `revenue` equals period revenue from payments. Packed orders
 * that have not been paid do not appear.
 */
export function productSales(data: StoreData, start: string, end: string): ProductSales[] {
  const map = new Map<string, ProductSales>();
  for (const invoice of data.invoices) {
    const payments = invoice.payments.filter((p) => inRange(p.date, start, end));
    const paidInRange = payments.reduce((s, p) => s + p.amount, 0);
    if (paidInRange <= 0 || invoice.total <= 0) continue;
    const order = data.orders.find((o) => o.id === invoice.orderId);
    const payDate = [...payments].sort((a, b) => a.date < b.date ? 1 : -1)[0]?.date ?? invoice.date;
    let allocated = 0;
    invoice.lines.forEach((line, index) => {
      const lineAmount = line.qty * line.unitPrice;
      const raw = lineAmount / invoice.total * paidInRange;
      const amount = index === invoice.lines.length - 1 ? paidInRange - allocated : Math.round(raw);
      allocated += amount;
      if (amount === 0) return;
      const qty = lineAmount > 0 ? round(line.qty * (amount / lineAmount)) : 0;
      const product = data.products.find((p) => p.id === line.productId);
      const entry = map.get(line.productId) ?? {
        productId: line.productId,
        name: product?.name ?? line.name,
        unit: product?.unit ?? line.unit,
        qty: 0,
        revenue: 0,
        lines: []
      };
      entry.qty = round(entry.qty + qty);
      entry.revenue += amount;
      entry.lines.push({
        orderId: invoice.orderId,
        customerName: invoice.customer.name,
        status: order?.status ?? 'Invoiced',
        date: payDate,
        qty,
        amount
      });
      map.set(line.productId, entry);
    });
  }
  return Array.from(map.values());
}