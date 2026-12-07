import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useCommercialActions } from '../../hooks/useCommercialActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { SelectField } from '../../components/ui/SelectField';
import { TextField, inputClass } from '../../components/ui/TextField';
import { Button } from '../../components/ui/Button';
import { InlineError } from '../../components/ui/InlineError';
import { TODAY, formatMMK, formatNumber, mmdd } from '../../utils/format';
import { nextSeqId } from '../../utils/ids';
import { productStock } from '../../utils/stock';

interface DraftLine {
  key: number;
  productId: string;
  qty: string;
  unitPrice: string;
}

export function OrderNewPage() {
  const { data } = useStore();
  const { createOrder } = useCommercialActions();
  const t = useT();
  const navigate = useNavigate();
  const firstProduct = data.products[0];
  const [customerId, setCustomerId] = useState('');
  const [date, setDate] = useState(TODAY);
  const [lines, setLines] = useState<DraftLine[]>([{ key: 1, productId: firstProduct?.id ?? '', qty: '', unitPrice: String(firstProduct?.price ?? '') }]);
  const [error, setError] = useState<string | null>(null);

  const subtotal = lines.reduce((s, l) => s + (parseInt(l.qty, 10) || 0) * (parseFloat(l.unitPrice) || 0), 0);
  const previewId = date ? nextSeqId(data.orders.map((o) => o.id), `SO-${mmdd(date)}-`, 3) : '—';

  function update(key: number, patch: Partial<DraftLine>) {
    setError(null);
    setLines((ls) => ls.map((l) => l.key === key ? { ...l, ...patch } : l));
  }

  function changeProduct(key: number, productId: string) {
    update(key, { productId, unitPrice: String(data.products.find((p) => p.id === productId)?.price ?? '') });
  }

  function save() {
    if (!customerId) return setError(t('Choose a customer'));
    if (!date) return setError(t('Choose an order date'));
    if (lines.length === 0) return setError(t('Add at least one product line'));
    for (const l of lines) {
      const q = parseInt(l.qty, 10);
      const p = parseFloat(l.unitPrice);
      if (!l.productId) return setError(t('Choose a product on every line'));
      if (!(q > 0) || String(q) !== l.qty.trim()) return setError(t('Every line needs a whole-number quantity greater than 0'));
      if (l.unitPrice === '' || !(p >= 0)) return setError(t('Unit price must be 0 or more'));
    }
    createOrder({ customerId, date, lines: lines.map((l) => ({ productId: l.productId, qty: parseInt(l.qty, 10), unitPrice: parseFloat(l.unitPrice) })) });
    navigate('/orders');
  }

  return (
    <div className="space-y-5">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-subtle hover:text-ink">
        <ArrowLeft size={16} aria-hidden="true" />
        {t('Orders')}
      </Link>
      <PageHeader title={t('New Order')} description={t('Build a draft order. Stock is checked when the order is confirmed.')} />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card title={t('Order details')}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <TextField label={t('Order no.')} value={previewId} readOnly className="tabular-nums" />
              <SelectField
                label={t('Customer')}
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  setError(null);
                }}
                options={[{ value: '', label: t('Choose customer') }, ...data.customers.map((c) => ({ value: c.id, label: `${c.name} · ${t(c.type)}` }))]} />
              
              <TextField label={t('Order date')} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </Card>

          <Card title={t('Product lines')} description={t('One order can contain one or more products.')}>
            <div className="space-y-3">
              <div className="hidden grid-cols-[1fr_110px_150px_130px_32px] gap-2 text-[12px] font-medium text-subtle md:grid">
                <span>{t('Product')}</span>
                <span className="text-right">{t('Quantity')}</span>
                <span className="text-right">{t('Unit price')}</span>
                <span className="text-right">{t('Line total')}</span>
                <span />
              </div>
              {lines.map((l) => {
                const stock = productStock(data, l.productId);
                const current = data.products.find((p) => p.id === l.productId);
                const total = (parseInt(l.qty, 10) || 0) * (parseFloat(l.unitPrice) || 0);
                return (
                  <div key={l.key} className="rounded-[10px] border border-line p-3 md:rounded-none md:border-0 md:p-0">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_110px_150px_130px_32px] md:items-center">
                      <label className="block space-y-1">
                        <span className="text-[12px] font-medium text-subtle md:sr-only">{t('Product')}</span>
                        <select aria-label={t('Product')} value={l.productId} onChange={(e) => changeProduct(l.key, e.target.value)} className={`${inputClass} w-full`}>
                          {data.products.map((p) =>
                          <option key={p.id} value={p.id}>
                              {p.name} ({p.unit})
                            </option>
                          )}
                        </select>
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[12px] font-medium text-subtle md:sr-only">{t('Quantity')}</span>
                        <input aria-label={t('Quantity')} type="number" min="1" step="1" value={l.qty} onChange={(e) => update(l.key, { qty: e.target.value })} className={`${inputClass} w-full text-right tabular-nums`} />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[12px] font-medium text-subtle md:sr-only">{t('Unit price')}</span>
                        <input aria-label={t('Unit price')} type="number" min="0" value={l.unitPrice} onChange={(e) => update(l.key, { unitPrice: e.target.value })} className={`${inputClass} w-full text-right tabular-nums`} />
                      </label>
                      <div className="flex items-center justify-between md:block md:text-right">
                        <span className="text-[12px] font-medium text-subtle md:hidden">{t('Line total')}</span>
                        <span className="text-sm font-medium tabular-nums">{formatMMK(total)}</span>
                      </div>
                      <button
                        type="button"
                        aria-label={t('Remove line')}
                        disabled={lines.length === 1}
                        onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}
                        className="flex h-8 w-8 items-center justify-center justify-self-end rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30">
                        
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="mt-1 text-[12px] tabular-nums text-subtle">
                      {t('Available {qty}', { qty: formatNumber(stock.available) })}
                      {current && parseFloat(l.unitPrice) !== current.price ? ` · ${t('Current selling price {amount}', { amount: formatMMK(current.price) })}` : ''}
                    </p>
                  </div>);

              })}
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={Plus}
              className="mt-3"
              onClick={() => setLines((ls) => [...ls, { key: Date.now(), productId: firstProduct?.id ?? '', qty: '', unitPrice: String(firstProduct?.price ?? '') }])}>
              
              {t('Add line')}
            </Button>
          </Card>
        </div>

        <Card title={t('Summary')} className="lg:sticky lg:top-20">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-subtle">{t('Lines')}</dt>
              <dd className="tabular-nums">{lines.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-subtle">{t('Status')}</dt>
              <dd>{t('Draft')}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <dt className="font-medium">{t('Subtotal')}</dt>
              <dd className="text-[17px] font-semibold tabular-nums">{formatMMK(subtotal)}</dd>
            </div>
          </dl>
          {error &&
          <div className="mt-3">
              <InlineError>{error}</InlineError>
            </div>
          }
          <div className="mt-4 flex flex-col gap-2">
            <Button onClick={save}>{t('Save as draft')}</Button>
            <Button variant="secondary" onClick={() => navigate('/orders')}>
              {t('Cancel')}
            </Button>
          </div>
        </Card>
      </div>
    </div>);

}