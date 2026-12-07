import React, { useEffect, useState } from 'react';
import { Banknote } from 'lucide-react';
import { useCommercialActions } from '../../hooks/useCommercialActions';
import { useT } from '../../hooks/useT';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { SelectField } from '../ui/SelectField';
import { InlineError } from '../ui/InlineError';
import { paymentMethodOptions } from '../../data/options';
import { TODAY, formatMMK } from '../../utils/format';
import { balanceDue } from '../../utils/invoices';
import type { Invoice, PaymentMethod } from '../../types/store';

export function PaymentModal({ invoice, open, onClose }: {invoice: Invoice;open: boolean;onClose: () => void;}) {
  const { recordPayment } = useCommercialActions();
  const t = useT();
  const balance = balanceDue(invoice);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(TODAY);
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAmount(String(balance));
      setDate(TODAY);
      setMethod('Cash');
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function save() {
    const a = parseFloat(amount);
    if (!(a > 0)) return setError(t('Amount must be greater than 0'));
    if (a > balance) return setError(t('Amount cannot exceed the balance of {amount}', { amount: formatMMK(balance) }));
    if (!date) return setError(t('Choose a payment date'));
    recordPayment(invoice.id, { amount: a, date, method });
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('Record payment')}
      description={t('{id} · balance {amount}', { id: invoice.id, amount: formatMMK(balance) })}
      footer={
      <>
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button icon={Banknote} onClick={save}>
            {t('Record payment')}
          </Button>
        </>
      }>
      
      <TextField label={t('Amount MMK')} type="number" min="0" max={balance} value={amount} onChange={(e) => {setAmount(e.target.value);setError(null);}} className="text-right tabular-nums" autoFocus />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField label={t('Payment date')} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <SelectField label={t('Method')} value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} options={paymentMethodOptions.map((m) => ({ value: m, label: t(m) }))} />
      </div>
      {error && <InlineError>{error}</InlineError>}
    </Modal>);

}