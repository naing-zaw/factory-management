import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSupplyActions } from '../../hooks/useSupplyActions';
import { useT } from '../../hooks/useT';
import { Drawer } from '../ui/Drawer';
import { DrawerSection } from '../ui/DrawerSection';
import { TextField, inputClass } from '../ui/TextField';
import { Button } from '../ui/Button';
import { InlineError } from '../ui/InlineError';
import { nextSeqId } from '../../utils/ids';
import { formatMMK } from '../../utils/format';
import { latestPrice } from '../../utils/stock';

interface DraftBom {
  key: number;
  materialId: string;
  qty: string;
}

export function ProductFormDrawer({ open, onClose }: {open: boolean;onClose: () => void;}) {
  const { data } = useStore();
  const { addProduct } = useSupplyActions();
  const t = useT();
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [price, setPrice] = useState('');
  const [bom, setBom] = useState<DraftBom[]>([]);
  const [error, setError] = useState<string | null>(null);
  const nextId = nextSeqId(data.products.map((p) => p.id), 'P', 4);

  useEffect(() => {
    if (open) {
      setName('');
      setUnit('');
      setPrice('');
      setBom([{ key: Date.now(), materialId: data.materials[0]?.id ?? '', qty: '' }]);
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const unitCost = bom.reduce((s, l) => s + (parseFloat(l.qty) || 0) * latestPrice(data, l.materialId), 0);

  function save() {
    const p = parseFloat(price);
    if (!name.trim()) return setError(t('Enter a product name'));
    if (data.products.some((x) => x.name.toLowerCase() === name.trim().toLowerCase())) return setError(t('A product with this name already exists'));
    if (!unit.trim()) return setError(t('Enter a unit, for example bag or loaf'));
    if (price === '' || !(p >= 0)) return setError(t('Selling price must be 0 or more'));
    const lines = bom.filter((l) => l.materialId && parseFloat(l.qty) > 0);
    if (lines.length === 0) return setError(t('Add at least one BOM line with a quantity greater than 0'));
    if (new Set(lines.map((l) => l.materialId)).size !== lines.length) return setError(t('Each material can appear only once in the BOM'));
    addProduct({ name: name.trim(), unit: unit.trim(), price: p, bom: lines.map((l) => ({ materialId: l.materialId, qty: parseFloat(l.qty) })) });
    onClose();
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      eyebrow={t('Product Setup')}
      title={t('Add product')}
      footer={
      <>
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button onClick={save}>{t('Save')}</Button>
        </>
      }>
      
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField label={t('Product ID')} value={nextId} readOnly />
        <TextField label={t('Name')} value={name} onChange={(e) => setName(e.target.value)} />
        <TextField label={t('Unit')} placeholder="bag" value={unit} onChange={(e) => setUnit(e.target.value)} />
        <TextField label={t('Selling price MMK')} type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="text-right tabular-nums" />
      </div>
      <DrawerSection title={t('Bill of materials')} aside={t('Material cost {amount} per unit', { amount: formatMMK(unitCost) })}>
        <div className="space-y-2">
          <div className="hidden grid-cols-[1fr_130px_32px] gap-2 text-[12px] font-medium text-subtle sm:grid">
            <span>{t('Material')}</span>
            <span className="text-right">{t('Qty per finished unit')}</span>
            <span />
          </div>
          {bom.map((l) => {
            const m = data.materials.find((x) => x.id === l.materialId);
            return (
              <div key={l.key} className="grid grid-cols-1 gap-2 rounded-[10px] border border-line p-3 sm:grid-cols-[1fr_130px_32px] sm:items-center sm:rounded-none sm:border-0 sm:p-0">
                <select aria-label={t('Material')} value={l.materialId} onChange={(e) => setBom((b) => b.map((x) => x.key === l.key ? { ...x, materialId: e.target.value } : x))} className={inputClass}>
                  {data.materials.map((mm) =>
                  <option key={mm.id} value={mm.id}>
                      {mm.name} ({mm.unit})
                    </option>
                  )}
                </select>
                <div className="relative">
                  <input
                    aria-label={t('Qty per finished unit')}
                    type="number"
                    min="0"
                    step="any"
                    value={l.qty}
                    onChange={(e) => setBom((b) => b.map((x) => x.key === l.key ? { ...x, qty: e.target.value } : x))}
                    className={`${inputClass} pr-12 text-right tabular-nums`} />
                  
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-subtle">{m?.unit}</span>
                </div>
                <button
                  type="button"
                  aria-label={t('Remove line')}
                  disabled={bom.length === 1}
                  onClick={() => setBom((b) => b.filter((x) => x.key !== l.key))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30">
                  
                  <Trash2 size={16} />
                </button>
              </div>);

          })}
        </div>
        <Button variant="ghost" size="sm" icon={Plus} className="mt-2" onClick={() => setBom((b) => [...b, { key: Date.now(), materialId: data.materials[0]?.id ?? '', qty: '' }])}>
          {t('Add BOM line')}
        </Button>
      </DrawerSection>
      {error && <InlineError>{error}</InlineError>}
    </Drawer>);

}