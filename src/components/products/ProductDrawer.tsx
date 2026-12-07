import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSupplyActions } from '../../hooks/useSupplyActions';
import { useT } from '../../hooks/useT';
import { Drawer } from '../ui/Drawer';
import { DrawerSection } from '../ui/DrawerSection';
import { DetailGrid } from '../ui/DetailGrid';
import { DataTable } from '../ui/DataTable';
import { StatusPill } from '../ui/StatusPill';
import { Button } from '../ui/Button';
import { InlineError } from '../ui/InlineError';
import { inputClass } from '../ui/TextField';
import { formatDate, formatMMK, formatNumber } from '../../utils/format';
import { bomUnitCost, productStock, stockStatus } from '../../utils/stock';

interface ProductDrawerProps {
  productId: string | null;
  canEdit: boolean;
  onClose: () => void;
}

export function ProductDrawer({ productId, canEdit, onClose }: ProductDrawerProps) {
  const { data } = useStore();
  const { updateProductPrice } = useSupplyActions();
  const t = useT();
  const product = data.products.find((p) => p.id === productId) ?? null;
  const [price, setPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPrice(product ? String(product.price) : '');
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const materialName = (id: string) => data.materials.find((m) => m.id === id)?.name ?? id;
  const materialUnit = (id: string) => data.materials.find((m) => m.id === id)?.unit ?? '';
  const stock = product ? productStock(data, product.id) : null;
  const batches = product ? data.batches.filter((b) => b.productId === product.id) : [];
  const orderLines = product ? data.orders.flatMap((o) => o.lines.filter((l) => l.productId === product.id).map((l) => ({ order: o, line: l }))) : [];
  const signed = (n: number) => <span className={n < 0 ? 'text-red-700' : ''}>{formatNumber(n)}</span>;

  function savePrice() {
    if (!product) return;
    const p = parseFloat(price);
    if (price === '' || !(p >= 0)) {
      setError(t('Selling price must be 0 or more'));
      return;
    }
    setError(null);
    if (p !== product.price) updateProductPrice(product.id, p);
  }

  return (
    <Drawer
      open={!!product}
      onClose={onClose}
      eyebrow={t('Product {id}', { id: product?.id ?? '' })}
      title={product?.name ?? ''}
      meta={stock && <StatusPill status={stockStatus(stock.available)} />}>
      
      {product && stock &&
      <>
          <DetailGrid
          items={[
          { label: t('QC passed'), value: formatNumber(stock.passed), numeric: true },
          { label: t('Packed and invoiced'), value: formatNumber(stock.packed + stock.invoiced), numeric: true },
          { label: t('On hand'), value: signed(stock.onHand), numeric: true },
          { label: t('Reserved'), value: formatNumber(stock.reserved), numeric: true },
          { label: t('Available'), value: signed(stock.available), numeric: true },
          { label: t('Material cost'), value: `${formatMMK(bomUnitCost(data, product))} / ${product.unit}`, numeric: true }]
          } />
        

          <DrawerSection title={t('Selling price')}>
            {canEdit ?
          <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full max-w-[220px]">
                    <input aria-label={t('Selling price MMK')} type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} className={`${inputClass} pr-14 text-right tabular-nums`} />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-subtle">MMK</span>
                  </div>
                  <Button variant="secondary" icon={Save} onClick={savePrice}>
                    {t('Save')}
                  </Button>
                </div>
                <p className="text-[12px] text-subtle">{t('Existing order lines keep the price they were created with.')}</p>
                {error && <InlineError>{error}</InlineError>}
              </div> :

          <p className="text-sm font-medium tabular-nums text-ink">
                {formatMMK(product.price)} / {product.unit}
              </p>
          }
          </DrawerSection>

          <DrawerSection title={t('Bill of materials')}>
            <DataTable
            compact
            rows={product.bom}
            rowKey={(l) => l.materialId}
            columns={[
            { key: 'm', header: t('Material'), render: (l) => materialName(l.materialId) },
            { key: 'q', header: t('Per unit'), align: 'right', render: (l) => `${formatNumber(l.qty, 3)} ${materialUnit(l.materialId)}` }]
            } />
          
          </DrawerSection>

          <DrawerSection title={t('Batches')} aside={String(batches.length)}>
            <DataTable
            compact
            rows={batches}
            rowKey={(b) => b.id}
            emptyText={t('No batches yet')}
            columns={[
            { key: 'id', header: t('Batch'), render: (b) => <span className="tabular-nums">{b.id}</span> },
            { key: 'date', header: t('Date'), render: (b) => formatDate(b.date) },
            { key: 'status', header: t('Status'), render: (b) => <StatusPill status={b.status} /> },
            { key: 'qty', header: t('Quantity'), align: 'right', render: (b) => b.qty }]
            } />
          
          </DrawerSection>

          <DrawerSection title={t('Order lines')} aside={String(orderLines.length)}>
            <DataTable
            compact
            rows={orderLines}
            rowKey={(l) => l.order.id}
            emptyText={t('Not on any order')}
            columns={[
            { key: 'id', header: t('Order'), render: (l) => l.order.id },
            { key: 'status', header: t('Status'), render: (l) => <StatusPill status={l.order.status} /> },
            { key: 'qty', header: t('Quantity'), align: 'right', render: (l) => l.line.qty },
            { key: 'price', header: t('Unit price'), align: 'right', render: (l) => formatMMK(l.line.unitPrice) }]
            } />
          
          </DrawerSection>
          <p className="text-[12px] text-subtle">
            <Link to="/production" className="font-medium text-brand hover:underline">
              {t('Open Production')}
            </Link>
          </p>
        </>
      }
    </Drawer>);

}