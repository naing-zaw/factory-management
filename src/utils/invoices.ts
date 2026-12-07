import type { Invoice, InvoiceStatus } from '../types/store';

export function paidAmount(invoice: Invoice): number {
  return invoice.payments.reduce((s, p) => s + p.amount, 0);
}

export function balanceDue(invoice: Invoice): number {
  return Math.max(0, invoice.total - paidAmount(invoice));
}

export function invoiceStatus(invoice: Invoice): InvoiceStatus {
  const paid = paidAmount(invoice);
  if (paid <= 0) return 'Unpaid';
  if (paid >= invoice.total) return 'Paid';
  return 'Partial';
}