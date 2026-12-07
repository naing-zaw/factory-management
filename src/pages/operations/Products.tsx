import React, { useMemo, useState } from 'react';
import { Plus, ScanLine } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { Tabs } from '../../components/ui/Tabs';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { QrCodesPanel } from '../../components/products/QrCodesPanel';
import { ScanQrModal } from '../../components/products/ScanQrModal';
import { ProductFormDrawer } from '../../components/products/ProductFormDrawer';
import { ProductDrawer } from '../../components/products/ProductDrawer';
import { formatMMK, formatNumber, matchesSearch } from '../../utils/format';
import { bomUnitCost, productStock, stockStatus } from '../../utils/stock';
import { can } from '../../utils/permissions';
import type { Product } from '../../types/store';

export function ProductsPage() {
  const { data, currentUser } = useStore();
  const t = useT();
  const canEdit = can(currentUser?.role, 'products.edit');
  const [tab, setTab] = useState('stock');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const rows = data.products.filter((p) => matchesSearch(search, p.id, p.name));
  const stock = useMemo(() => Object.fromEntries(data.products.map((p) => [p.id, productStock(data, p.id)])), [data]);
  const materialName = (id: string) => data.materials.find((m) => m.id === id)?.name ?? id;
  const materialUnit = (id: string) => data.materials.find((m) => m.id === id)?.unit ?? '';

  const productCell = (p: Product) =>
  <div>
      <div className="font-medium">{p.name}</div>
      <div className="text-[12px] tabular-nums text-subtle">{p.id}</div>
    </div>;

  const signed = (n: number) => <span className={n < 0 ? 'font-medium text-red-700' : ''}>{formatNumber(n)}</span>;

  const stockColumns: Column<Product>[] = [
  { key: 'product', header: t('Product'), render: productCell },
  { key: 'onHand', header: t('On hand'), align: 'right', render: (p) => signed(stock[p.id].onHand) },
  { key: 'reserved', header: t('Reserved'), align: 'right', render: (p) => formatNumber(stock[p.id].reserved) },
  { key: 'available', header: t('Available'), align: 'right', render: (p) => signed(stock[p.id].available) },
  { key: 'status', header: t('Status'), render: (p) => <StatusPill status={stockStatus(stock[p.id].available)} /> },
  { key: 'price', header: t('Selling price'), align: 'right', render: (p) => `${formatMMK(p.price)} / ${p.unit}` }];


  const setupColumns: Column<Product>[] = [
  { key: 'product', header: t('Product'), render: productCell },
  { key: 'unit', header: t('Unit'), render: (p) => p.unit },
  { key: 'price', header: t('Price'), align: 'right', render: (p) => formatMMK(p.price) },
  {
    key: 'bom',
    header: t('BOM per unit'),
    render: (p) =>
    <div className="flex flex-wrap gap-1.5">
          {p.bom.map((l) =>
      <span key={l.materialId} className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[12px] tabular-nums text-slate-700">
              {materialName(l.materialId)} {formatNumber(l.qty, 3)} {materialUnit(l.materialId)}
            </span>
      )}
        </div>

  },
  { key: 'cost', header: t('Material cost'), align: 'right', render: (p) => formatMMK(bomUnitCost(data, p)) }];


  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Products')}
        description={t('Finished-goods stock, selling prices and bills of materials.')}
        actions={
        <Button icon={ScanLine} onClick={() => setScanOpen(true)}>
            {t('Scan QR')}
          </Button>
        } />
      
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
        { id: 'stock', label: t('Products Stock'), count: data.products.length },
        { id: 'setup', label: t('Product Setup'), count: data.products.length }]
        } />
      
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('Search product')}
        trailing={
        tab === 'stock' ?
        <span className="text-[12px] text-subtle">{t('Read-only. Available = QC passed − confirmed, packed and invoiced orders.')}</span> :
        canEdit ?
        <Button variant="secondary" icon={Plus} onClick={() => setAddOpen(true)}>
              {t('Add product')}
            </Button> :
        null
        } />
      
      <DataTable columns={tab === 'stock' ? stockColumns : setupColumns} rows={rows} rowKey={(p) => p.id} onRowClick={(p) => setSelectedId(p.id)} />

      <QrCodesPanel onShowAll={() => setScanOpen(true)} />

      <ScanQrModal open={scanOpen} onClose={() => setScanOpen(false)} />
      <ProductFormDrawer open={addOpen} onClose={() => setAddOpen(false)} />
      <ProductDrawer productId={selectedId} canEdit={canEdit && tab === 'setup'} onClose={() => setSelectedId(null)} />
    </div>);

}