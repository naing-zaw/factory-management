import type { Batch, ConsumedLine, Material, Order, Product, StoreData } from '../types/store';

export const LOW_STOCK_THRESHOLD = 20;

export type StockStatus = 'In stock' | 'Low stock' | 'Out of stock';

export interface Requirement {
  materialId: string;
  name: string;
  unit: string;
  required: number;
  onHand: number;
  short: number;
}

export interface ProductShortage {
  productId: string;
  name: string;
  needed: number;
  available: number;
}

export function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function findMaterialByName(materials: Material[], name: string): Material | undefined {
  const n = name.trim().toLowerCase();
  if (!n) return undefined;
  return materials.find((m) => m.name.toLowerCase() === n);
}

/** Materials a batch is currently holding out of stock. Planned and cancelled batches hold none. */
export function batchConsumption(batch: Batch): ConsumedLine[] {
  if (batch.status === 'Planned' || batch.status === 'Cancelled') return [];
  return batch.consumed ?? [];
}

export function materialUsage(data: StoreData, materialId: string) {
  const rows: {batch: Batch;product: Product | undefined;qty: number;}[] = [];
  for (const batch of data.batches) {
    const line = batchConsumption(batch).find((l) => l.materialId === materialId);
    if (line) rows.push({ batch, product: data.products.find((p) => p.id === batch.productId), qty: line.qty });
  }
  return rows;
}

/** On hand = purchases − batch consumption − raw-material wastage. */
export function materialSummary(data: StoreData, materialId: string) {
  const purchased = round(data.purchases.filter((p) => p.materialId === materialId).reduce((s, p) => s + p.qty, 0));
  const consumed = round(materialUsage(data, materialId).reduce((s, r) => s + r.qty, 0));
  const wasted = round(data.wastage.filter((w) => w.kind === 'raw' && w.materialId === materialId).reduce((s, w) => s + w.qty, 0));
  return { purchased, consumed, wasted, onHand: round(purchased - consumed - wasted) };
}

export function latestPrice(data: StoreData, materialId: string): number {
  const sorted = data.purchases.filter((p) => p.materialId === materialId).sort((a, b) => a.date < b.date ? 1 : -1);
  return sorted[0]?.unitPrice ?? 0;
}

export function stockStatus(onHand: number): StockStatus {
  if (onHand <= 0) return 'Out of stock';
  if (onHand < LOW_STOCK_THRESHOLD) return 'Low stock';
  return 'In stock';
}

export function bomUnitCost(data: StoreData, product: Product): number {
  return product.bom.reduce((s, l) => s + l.qty * latestPrice(data, l.materialId), 0);
}

export function batchRequirements(data: StoreData, batch: {productId: string;qty: number;}): Requirement[] {
  const product = data.products.find((p) => p.id === batch.productId);
  if (!product) return [];
  return product.bom.map((line) => {
    const material = data.materials.find((m) => m.id === line.materialId);
    const required = round(line.qty * batch.qty);
    const onHand = materialSummary(data, line.materialId).onHand;
    return {
      materialId: line.materialId,
      name: material?.name ?? line.materialId,
      unit: material?.unit ?? '',
      required,
      onHand,
      short: round(Math.max(0, required - onHand))
    };
  });
}

/**
 * Finished stock. On hand = QC passed − packed − invoiced (physically left).
 * Reserved = confirmed orders. Available = on hand − reserved.
 */
export function productStock(data: StoreData, productId: string) {
  const passed = data.qcRecords.
  filter((r) => data.batches.find((b) => b.id === r.batchId)?.productId === productId).
  reduce((s, r) => s + r.passedQty, 0);
  let reserved = 0;
  let packed = 0;
  let invoiced = 0;
  for (const order of data.orders) {
    const qty = order.lines.filter((l) => l.productId === productId).reduce((s, l) => s + l.qty, 0);
    if (order.status === 'Confirmed') reserved += qty;
    if (order.status === 'Packed') packed += qty;
    if (order.status === 'Invoiced') invoiced += qty;
  }
  const onHand = passed - packed - invoiced;
  return { passed, reserved, packed, invoiced, onHand, available: onHand - reserved };
}

export function orderShortages(data: StoreData, order: Order): ProductShortage[] {
  const needed = new Map<string, number>();
  order.lines.forEach((l) => needed.set(l.productId, (needed.get(l.productId) ?? 0) + l.qty));
  const result: ProductShortage[] = [];
  needed.forEach((qty, productId) => {
    const available = productStock(data, productId).available;
    if (qty > available) {
      result.push({ productId, name: data.products.find((p) => p.id === productId)?.name ?? productId, needed: qty, available });
    }
  });
  return result;
}