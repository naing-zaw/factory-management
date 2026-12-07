import type { Order, Product } from '../types/store';

export function orderTotal(order: Order): number {
  return order.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
}

export function orderSummary(order: Order, products: Product[]): string {
  return order.lines.
  map((l) => `${l.qty} ${products.find((p) => p.id === l.productId)?.name ?? l.productId}`).
  join(', ');
}