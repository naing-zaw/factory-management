import { useCommit } from './useCommit';
import { TODAY, TODAY_MMDD, formatMMK, formatNumber, nowIso } from '../utils/format';
import { nextSeqId } from '../utils/ids';
import { batchRequirements, findMaterialByName, round, type Requirement } from '../utils/stock';
import type { Batch, BomLine, Material, Product, Purchase, QcRecord, Unit, Wastage } from '../types/store';

export function useSupplyActions() {
  const { data, commit, actor, t } = useCommit();
  const productOf = (id: string) => data.products.find((p) => p.id === id);
  const materialOf = (id: string) => data.materials.find((m) => m.id === id);

  function addPurchase(input: {materialName: string;unit: Unit;qty: number;unitPrice: number;}) {
    const existing = findMaterialByName(data.materials, input.materialName);
    const material: Material = existing ?? { id: nextSeqId(data.materials.map((m) => m.id), 'R', 4), name: input.materialName.trim(), unit: input.unit };
    const purchase: Purchase = { id: nextSeqId(data.purchases.map((p) => p.id), 'PU', 4), date: TODAY, materialId: material.id, qty: input.qty, unitPrice: input.unitPrice };
    commit(
      (d) => ({ ...d, materials: existing ? d.materials : [...d.materials, material], purchases: [purchase, ...d.purchases] }),
      'Purchase',
      { key: '{id} {name} · {qty} {unit} @ {price}', params: { id: material.id, name: material.name, qty: formatNumber(input.qty), unit: material.unit, price: formatMMK(input.unitPrice) } },
      t('Purchase recorded for {name}', { name: material.name })
    );
  }

  function addProduct(input: {name: string;unit: string;price: number;bom: BomLine[];}) {
    const product: Product = { id: nextSeqId(data.products.map((p) => p.id), 'P', 4), ...input };
    commit(
      (d) => ({ ...d, products: [...d.products, product] }),
      'Product created',
      { key: '{id} {name} · {price} · {count} BOM lines', params: { id: product.id, name: product.name, price: formatMMK(product.price), count: product.bom.length } },
      t('{name} added to Product Setup', { name: product.name })
    );
  }

  function updateProductPrice(productId: string, price: number) {
    const p = productOf(productId);
    if (!p) return;
    commit(
      (d) => ({ ...d, products: d.products.map((x) => x.id === productId ? { ...x, price } : x) }),
      'Price changed',
      { key: '{id} {name}: {from} → {to}', params: { id: p.id, name: p.name, from: formatMMK(p.price), to: formatMMK(price) } },
      t('Selling price updated for {name}', { name: p.name })
    );
  }

  function addBatch(productId: string, qty: number) {
    const p = productOf(productId);
    if (!p) return;
    const id = nextSeqId(data.batches.map((b) => b.id), `22${TODAY_MMDD}`, 2);
    const batch: Batch = { id, productId, qty, status: 'Planned', date: TODAY, createdBy: actor };
    commit((d) => ({ ...d, batches: [batch, ...d.batches] }), 'Batch planned', { key: '{id} {name} × {qty}', params: { id, name: p.name, qty } }, t('Batch {id} planned', { id }));
  }

  /** Returns the short materials when blocked; an empty list means the batch started. */
  function startBatch(batchId: string): Requirement[] {
    const b = data.batches.find((x) => x.id === batchId);
    const p = b ? productOf(b.productId) : undefined;
    if (!b || !p || b.status !== 'Planned') return [];
    const reqs = batchRequirements(data, b);
    const short = reqs.filter((r) => r.short > 0);
    if (short.length) return short;
    const consumed = reqs.map((r) => ({ materialId: r.materialId, qty: r.required }));
    commit(
      (d) => ({ ...d, batches: d.batches.map((x) => x.id === batchId ? { ...x, status: 'In progress' as const, startedAt: nowIso(), consumed } : x) }),
      'Batch started',
      { key: '{id} {name} × {qty} · used {materials}', params: { id: b.id, name: p.name, qty: b.qty, materials: reqs.map((r) => `${r.name} ${formatNumber(r.required)} ${r.unit}`).join(', ') } },
      t('Batch {id} started · materials deducted', { id: b.id })
    );
    return [];
  }

  function sendToQc(batchId: string) {
    const b = data.batches.find((x) => x.id === batchId);
    const p = b ? productOf(b.productId) : undefined;
    if (!b || !p || b.status !== 'In progress') return;
    commit(
      (d) => ({ ...d, batches: d.batches.map((x) => x.id === batchId ? { ...x, status: 'QC Hold' as const, sentToQcAt: nowIso(), sentToQcBy: actor } : x) }),
      'Sent to QC',
      { key: '{id} {name} × {qty}', params: { id: b.id, name: p.name, qty: b.qty } },
      t('Batch {id} sent to QC', { id: b.id })
    );
  }

  function cancelBatch(batchId: string) {
    const b = data.batches.find((x) => x.id === batchId);
    const p = b ? productOf(b.productId) : undefined;
    if (!b || !p || b.status !== 'Planned' && b.status !== 'In progress') return;
    const returned = b.status === 'In progress' ? b.consumed ?? [] : [];
    const returnedText = returned.map((l) => `${materialOf(l.materialId)?.name ?? l.materialId} ${formatNumber(l.qty)} ${materialOf(l.materialId)?.unit ?? ''}`).join(', ');
    commit(
      (d) => ({ ...d, batches: d.batches.map((x) => x.id === batchId ? { ...x, status: 'Cancelled' as const, consumed: undefined, closedAt: nowIso() } : x) }),
      'Batch cancelled',
      returned.length
        ? { key: '{id} {name} × {qty} · returned {materials}', params: { id: b.id, name: p.name, qty: b.qty, materials: returnedText } }
        : { key: '{id} {name} × {qty}', params: { id: b.id, name: p.name, qty: b.qty } },
      returned.length ? t('Batch {id} cancelled · materials returned to stock', { id: b.id }) : t('Batch {id} cancelled', { id: b.id })
    );
  }

  function recordQc(input: {batchId: string;passedQty: number;failedQty: number;note: string;failCost: number;}) {
    const b = data.batches.find((x) => x.id === input.batchId);
    const p = b ? productOf(b.productId) : undefined;
    if (!b || !p || b.status !== 'QC Hold' || input.passedQty + input.failedQty !== b.qty) return;
    const at = nowIso();
    const result = input.passedQty > 0 ? 'Pass' : 'Fail';
    const record: QcRecord = { id: `QC-${b.id}`, batchId: b.id, result, passedQty: input.passedQty, failedQty: input.failedQty, note: input.note, at, officer: actor };
    const codes = Array.from({ length: input.passedQty }, (_, i) => ({ code: `QR-${b.id}-${String(i + 1).padStart(2, '0')}`, batchId: b.id, productId: p.id, issuedAt: at }));
    const waste: Wastage[] =
    input.failedQty > 0 ?
    [
    {
      id: nextSeqId(data.wastage.map((w) => w.id), 'W', 4),
      date: TODAY,
      kind: 'qc',
      productId: p.id,
      qty: input.failedQty,
      cost: input.failCost,
      note: input.note || 'Failed QC inspection',
      user: actor,
      sourceBatchId: b.id,
      qcRecordId: record.id
    }] :

    [];
    const message =
    input.failedQty === 0 ?
    t('Batch {id} passed · {count} QR codes issued', { id: b.id, count: codes.length }) :
    input.passedQty === 0 ?
    t('Batch {id} failed · {failed} sent to wastage', { id: b.id, failed: input.failedQty }) :
    t('Batch {id}: {passed} passed, {failed} sent to wastage', { id: b.id, passed: input.passedQty, failed: input.failedQty });
    let detailKey = '{id} {name}: {passed} passed, {failed} failed';
    const detailParams: Record<string, string | number> = { id: b.id, name: p.name, passed: input.passedQty, failed: input.failedQty };
    if (codes.length) {
      detailKey += ' · {codes} QR codes issued';
      detailParams.codes = codes.length;
    }
    if (waste.length) {
      detailKey += ' · {cost} to QC Failed wastage';
      detailParams.cost = formatMMK(input.failCost);
    }
    commit(
      (d) => ({
        ...d,
        batches: d.batches.map((x) => x.id === b.id ? { ...x, status: result === 'Pass' ? 'Passed' as const : 'Failed' as const, closedAt: at } : x),
        qcRecords: [record, ...d.qcRecords],
        qrCodes: [...codes, ...d.qrCodes],
        wastage: [...waste, ...d.wastage]
      }),
      result === 'Pass' ? 'QC pass' : 'QC fail',
      { key: detailKey, params: detailParams },
      message
    );
  }

  function addWastage(input: {date: string;materialId: string;qty: number;cost: number;}) {
    const m = materialOf(input.materialId);
    if (!m) return;
    const waste: Wastage = { id: nextSeqId(data.wastage.map((w) => w.id), 'W', 4), date: input.date, kind: 'raw', materialId: m.id, qty: round(input.qty), cost: input.cost, note: 'Raw material loss', user: actor };
    commit(
      (d) => ({ ...d, wastage: [waste, ...d.wastage] }),
      'Wastage',
      { key: '{id} {name} · {qty} {unit} · {cost}', params: { id: m.id, name: m.name, qty: formatNumber(input.qty), unit: m.unit, cost: formatMMK(input.cost) } },
      t('{name} loss recorded', { name: m.name })
    );
  }

  return { addPurchase, addProduct, updateProductPrice, addBatch, startBatch, sendToQc, cancelBatch, recordQc, addWastage };
}