import React from 'react';
import { useT } from '../../hooks/useT';
import { formatDate, formatMMK } from '../../utils/format';
import { balanceDue, invoiceStatus, paidAmount } from '../../utils/invoices';
import type { Invoice } from '../../types/store';

/** The printable body of an invoice or receipt (bill-to, lines or payments, totals). */
export function InvoiceBody({ invoice, variant }: {invoice: Invoice;variant: 'invoice' | 'receipt';}) {
  const t = useT();
  const paid = paidAmount(invoice);
  return (
    <div className="space-y-6 text-[13px]">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle">{variant === 'invoice' ? t('Bill to') : t('Received from')}</div>
          <div className="mt-1 font-semibold text-ink">{invoice.customer.name}</div>
          <div className="text-subtle">{invoice.customer.address || '—'}</div>
          <div className="tabular-nums text-subtle">{invoice.customer.phone || '—'}</div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-right">
          <dt className="text-subtle">{t('Invoice no.')}</dt>
          <dd className="font-medium tabular-nums">{invoice.id}</dd>
          <dt className="text-subtle">{t('Order')}</dt>
          <dd className="tabular-nums">{invoice.orderId}</dd>
          <dt className="text-subtle">{t('Issued')}</dt>
          <dd className="tabular-nums">{formatDate(invoice.date)}</dd>
          <dt className="text-subtle">{t('Status')}</dt>
          <dd>{t(invoiceStatus(invoice))}</dd>
        </dl>
      </div>

      {variant === 'invoice' ?
      <>
      <ul className="divide-y divide-line print:hidden sm:hidden">
          {invoice.lines.map((l, i) =>
        <li key={`${l.productId}-${i}`} className="py-2">
              <div className="font-medium text-ink">{l.name}</div>
              <div className="mt-1 flex justify-between gap-3 text-subtle">
                <span className="tabular-nums">{l.qty} {l.unit} × {formatMMK(l.unitPrice)}</span>
                <span className="font-medium tabular-nums text-ink">{formatMMK(l.qty * l.unitPrice)}</span>
              </div>
            </li>
        )}
        </ul>
      <div className="hidden overflow-x-auto print:block sm:block">
      <table className="w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th className="py-2 pr-3 font-semibold">{t('Product')}</th>
              <th className="py-2 pr-3 text-right font-semibold">{t('Quantity')}</th>
              <th className="py-2 pr-3 text-right font-semibold">{t('Unit price')}</th>
              <th className="py-2 text-right font-semibold">{t('Line total')}</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((l, i) =>
          <tr key={`${l.productId}-${i}`} className="border-b border-line">
                <td className="py-2 pr-3">{l.name}</td>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {l.qty} {l.unit}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatMMK(l.unitPrice)}</td>
                <td className="py-2 text-right tabular-nums">{formatMMK(l.qty * l.unitPrice)}</td>
              </tr>
          )}
          </tbody>
        </table>
      </div>
      </> :
      null}

      <div>
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle">{t('Payments')}</div>
        {invoice.payments.length === 0 ?
        <p className="text-subtle">{t('No payments recorded yet.')}</p> :

        <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse">
            <thead>
              <tr className="border-b border-ink text-left">
                <th className="py-1.5 pr-3 font-semibold">{t('Receipt no.')}</th>
                <th className="py-1.5 pr-3 font-semibold">{t('Date')}</th>
                <th className="py-1.5 pr-3 font-semibold">{t('Method')}</th>
                <th className="py-1.5 text-right font-semibold">{t('Amount')}</th>
              </tr>
            </thead>
            <tbody>
              {invoice.payments.map((p) =>
            <tr key={p.id} className="border-b border-line">
                  <td className="py-1.5 pr-3 tabular-nums">{p.id}</td>
                  <td className="py-1.5 pr-3 tabular-nums">{formatDate(p.date)}</td>
                  <td className="py-1.5 pr-3">{t(p.method)}</td>
                  <td className="py-1.5 text-right tabular-nums">{formatMMK(p.amount)}</td>
                </tr>
            )}
            </tbody>
          </table>
        </div>
        }
      </div>

      <dl className="w-full max-w-[280px] space-y-1.5 sm:ml-auto">
        <div className="flex justify-between">
          <dt className="text-subtle">{t('Total')}</dt>
          <dd className="font-medium tabular-nums">{formatMMK(invoice.total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-subtle">{t('Paid')}</dt>
          <dd className="tabular-nums">{formatMMK(paid)}</dd>
        </div>
        <div className="flex justify-between border-t-2 border-ink pt-1.5">
          <dt className="font-semibold">{t('Balance')}</dt>
          <dd className="text-[15px] font-semibold tabular-nums">{formatMMK(balanceDue(invoice))}</dd>
        </div>
      </dl>
    </div>);

}