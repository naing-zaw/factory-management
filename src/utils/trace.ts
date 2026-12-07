import type { Order, StoreData } from '../types/store';
import { batchConsumption } from './stock';

/**
 * Resolves a QR code to its batch, QC record and — when possible — the customer order.
 * Units are allocated first-in-first-out: QC-passed units (in QC order) are matched to
 * packed and invoiced order lines (in order date order).
 */
export function traceCode(data: StoreData, code: string) {
  const qr = data.qrCodes.find((q) => q.code.toLowerCase() === code.trim().toLowerCase());
  if (!qr) return null;
  const batch = data.batches.find((b) => b.id === qr.batchId);
  const product = data.products.find((p) => p.id === qr.productId);
  const record = data.qcRecords.find((r) => r.batchId === qr.batchId);
  const unitIndex = parseInt(qr.code.slice(qr.code.lastIndexOf('-') + 1), 10) || 1;

  const passed = data.qcRecords.
  filter((r) => r.passedQty > 0 && data.batches.find((b) => b.id === r.batchId)?.productId === qr.productId).
  sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
  let offset = 0;
  for (const r of passed) {
    if (r.batchId === qr.batchId) break;
    offset += r.passedQty;
  }
  const position = offset + unitIndex;

  const lines = data.orders.
  filter((o) => o.status === 'Packed' || o.status === 'Invoiced').
  sort((a, b) => a.date === b.date ? a.id.localeCompare(b.id) : a.date < b.date ? -1 : 1).
  flatMap((o) => o.lines.filter((l) => l.productId === qr.productId).map((l) => ({ order: o, qty: l.qty })));
  let cumulative = 0;
  let order: Order | undefined;
  for (const l of lines) {
    cumulative += l.qty;
    if (position <= cumulative) {
      order = l.order;
      break;
    }
  }
  const customer = order ? data.customers.find((c) => c.id === order?.customerId) : undefined;
  const consumed = batch ? batchConsumption(batch) : [];
  return { qr, batch, product, record, order, customer, consumed };
}