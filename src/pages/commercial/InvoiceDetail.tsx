import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Banknote, Printer, Receipt } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { DocumentHeader } from '../../components/print/DocumentHeader';
import { PrintPreview } from '../../components/print/PrintPreview';
import { InvoiceBody } from '../../components/billing/InvoiceBody';
import { PaymentModal } from '../../components/billing/PaymentModal';
import { formatDate, formatMMK } from '../../utils/format';
import { balanceDue, invoiceStatus, paidAmount } from '../../utils/invoices';

export function InvoiceDetailPage() {
  const { invoiceId = '' } = useParams();
  const { data } = useStore();
  const t = useT();
  const [payOpen, setPayOpen] = useState(false);
  const [print, setPrint] = useState<'invoice' | 'receipt' | null>(null);
  const invoice = data.invoices.find((i) => i.id === invoiceId);

  const back =
  <Link to="/billing" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-subtle hover:text-ink">
      <ArrowLeft size={16} aria-hidden="true" />
      {t('Billing')}
    </Link>;


  if (!invoice) {
    return (
      <div className="space-y-5">
        {back}
        <Card>
          <p className="py-6 text-center text-sm text-subtle">{t('Invoice {id} was not found.', { id: invoiceId })}</p>
        </Card>
      </div>);

  }

  const status = invoiceStatus(invoice);
  const balance = balanceDue(invoice);

  return (
    <div className="space-y-5">
      {back}
      <PageHeader
        title={invoice.id}
        description={t('Invoice for {customer} · order {order}', { customer: invoice.customer.name, order: invoice.orderId })}
        actions={
        <>
            <Button variant="secondary" icon={Printer} onClick={() => setPrint('invoice')}>
              {t('Print invoice')}
            </Button>
            <Button variant="secondary" icon={Receipt} onClick={() => setPrint('receipt')} disabled={invoice.payments.length === 0}>
              {t('Print receipt')}
            </Button>
            <Button icon={Banknote} onClick={() => setPayOpen(true)} disabled={balance <= 0}>
              {t('Record payment')}
            </Button>
          </>
        } />
      

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_300px]">
        <section className="order-2 rounded-[14px] border border-line bg-white p-4 sm:p-8 lg:order-1">
          <DocumentHeader title={t('Invoice')} subtitle={formatDate(invoice.date)} />
          <div className="mt-6">
            <InvoiceBody invoice={invoice} variant="invoice" />
          </div>
          <p className="mt-8 border-t border-line pt-3 text-[11px] text-subtle">{t('Software by Northmill')}</p>
        </section>

        <Card title={t('Summary')} className="order-1 lg:sticky lg:top-20 lg:order-2">
          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-subtle">{t('Status')}</dt>
              <dd>
                <StatusPill status={status} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-subtle">{t('Total')}</dt>
              <dd className="tabular-nums">{formatMMK(invoice.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-subtle">{t('Paid')}</dt>
              <dd className="tabular-nums">{formatMMK(paidAmount(invoice))}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <dt className="font-medium">{t('Balance')}</dt>
              <dd className="text-[17px] font-semibold tabular-nums">{formatMMK(balance)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[12px] text-subtle">{t('{count} payments recorded', { count: invoice.payments.length })}</p>
        </Card>
      </div>

      <PaymentModal invoice={invoice} open={payOpen} onClose={() => setPayOpen(false)} />
      <PrintPreview open={print !== null} onClose={() => setPrint(null)} title={print === 'receipt' ? t('Receipt') : t('Invoice')} subtitle={`${invoice.id} · ${formatDate(invoice.date)}`}>
        <InvoiceBody invoice={invoice} variant={print === 'receipt' ? 'receipt' : 'invoice'} />
      </PrintPreview>
    </div>);

}