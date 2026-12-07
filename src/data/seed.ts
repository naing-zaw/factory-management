import type { StoreData } from '../types/store';

export const seedData: StoreData = {
  language: 'en',
  users: [
  { id: 'u1', name: 'Super Admin 1', username: 'admin', password: 'admin123', role: 'Super Admin', status: 'Active' },
  { id: 'u2', name: 'Super Admin 2', username: 'admin2', password: 'admin123', role: 'Super Admin', status: 'Active' },
  { id: 'u3', name: 'Ma Hla', username: 'production1', password: 'prod123', role: 'Production Supervisor', status: 'Active' },
  { id: 'u4', name: 'Ko Aung', username: 'qc1', password: 'qc123', role: 'QC Officer', status: 'Active' },
  { id: 'u5', name: 'Su Mon', username: 'sales1', password: 'sales123', role: 'Sales', status: 'Active' }],

  materials: [
  { id: 'R0001', name: 'Sugar', unit: 'kg' },
  { id: 'R0002', name: 'Palm oil', unit: 'liter' },
  { id: 'R0003', name: 'Wheat flour', unit: 'kg' },
  { id: 'R0004', name: 'Salt', unit: 'kg' },
  { id: 'R0005', name: 'Yeast', unit: 'g' }],

  purchases: [
  { id: 'PU0002', date: '2026-10-18', materialId: 'R0001', qty: 50, unitPrice: 1900 },
  { id: 'PU0003', date: '2026-10-05', materialId: 'R0002', qty: 40, unitPrice: 4200 },
  { id: 'PU0004', date: '2026-10-03', materialId: 'R0003', qty: 80, unitPrice: 1600 },
  { id: 'PU0001', date: '2026-10-02', materialId: 'R0001', qty: 100, unitPrice: 1800 },
  { id: 'PU0005', date: '2026-10-01', materialId: 'R0004', qty: 15, unitPrice: 900 },
  { id: 'PU0006', date: '2026-09-28', materialId: 'R0005', qty: 200, unitPrice: 50 }],

  products: [
  { id: 'P0001', name: 'Butter biscuit', unit: 'bag', price: 2500, bom: [{ materialId: 'R0001', qty: 0.2 }, { materialId: 'R0003', qty: 0.3 }] },
  {
    id: 'P0002',
    name: 'Fried snack',
    unit: 'pack',
    price: 1500,
    bom: [{ materialId: 'R0002', qty: 0.1 }, { materialId: 'R0003', qty: 0.15 }, { materialId: 'R0004', qty: 0.01 }]
  },
  {
    id: 'P0003',
    name: 'Soft bread',
    unit: 'loaf',
    price: 2000,
    bom: [{ materialId: 'R0003', qty: 0.4 }, { materialId: 'R0005', qty: 5 }, { materialId: 'R0004', qty: 0.01 }]
  }],

  batches: [
  { id: '22102201', productId: 'P0003', qty: 25, status: 'Planned', date: '2026-10-22', createdBy: 'Ma Hla' },
  {
    id: '22102101',
    productId: 'P0002',
    qty: 30,
    status: 'In progress',
    date: '2026-10-21',
    createdBy: 'Ma Hla',
    startedAt: '2026-10-21T08:40',
    consumed: [{ materialId: 'R0002', qty: 3 }, { materialId: 'R0003', qty: 4.5 }, { materialId: 'R0004', qty: 0.3 }]
  },
  {
    id: '22102001',
    productId: 'P0001',
    qty: 40,
    status: 'Passed',
    date: '2026-10-20',
    createdBy: 'Ma Hla',
    startedAt: '2026-10-20T07:00',
    consumed: [{ materialId: 'R0001', qty: 8 }, { materialId: 'R0003', qty: 12 }],
    sentToQcAt: '2026-10-20T13:15',
    sentToQcBy: 'Ma Hla',
    closedAt: '2026-10-20T16:10'
  },
  {
    id: '22101901',
    productId: 'P0003',
    qty: 20,
    status: 'QC Hold',
    date: '2026-10-19',
    createdBy: 'Ma Hla',
    startedAt: '2026-10-19T06:30',
    consumed: [{ materialId: 'R0003', qty: 8 }, { materialId: 'R0005', qty: 100 }, { materialId: 'R0004', qty: 0.2 }],
    sentToQcAt: '2026-10-19T08:30',
    sentToQcBy: 'Ma Hla'
  },
  {
    id: '22101501',
    productId: 'P0003',
    qty: 20,
    status: 'Passed',
    date: '2026-10-15',
    createdBy: 'Ma Hla',
    startedAt: '2026-10-15T07:10',
    consumed: [{ materialId: 'R0003', qty: 8 }, { materialId: 'R0005', qty: 100 }, { materialId: 'R0004', qty: 0.2 }],
    sentToQcAt: '2026-10-15T14:00',
    sentToQcBy: 'Ma Hla',
    closedAt: '2026-10-15T15:40'
  },
  {
    id: '22100801',
    productId: 'P0002',
    qty: 40,
    status: 'Passed',
    date: '2026-10-08',
    createdBy: 'Ma Hla',
    startedAt: '2026-10-08T07:20',
    consumed: [{ materialId: 'R0002', qty: 4 }, { materialId: 'R0003', qty: 6 }, { materialId: 'R0004', qty: 0.4 }],
    sentToQcAt: '2026-10-08T13:00',
    sentToQcBy: 'Ma Hla',
    closedAt: '2026-10-08T16:00'
  }],

  qcRecords: [
  { id: 'QC-22102001', batchId: '22102001', result: 'Pass', passedQty: 40, failedQty: 0, note: 'Weight and seal checked', at: '2026-10-20T16:10', officer: 'Ko Aung' },
  { id: 'QC-22101501', batchId: '22101501', result: 'Pass', passedQty: 14, failedQty: 6, note: '6 loaves under weight', at: '2026-10-15T15:40', officer: 'Ko Aung' },
  { id: 'QC-22100801', batchId: '22100801', result: 'Pass', passedQty: 40, failedQty: 0, note: 'Oil level and pack seal checked', at: '2026-10-08T16:00', officer: 'Ko Aung' }],

  qrCodes: [
  ...Array.from({ length: 40 }, (_, i) => ({
    code: `QR-22102001-${String(i + 1).padStart(2, '0')}`,
    batchId: '22102001',
    productId: 'P0001',
    issuedAt: '2026-10-20T16:10'
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    code: `QR-22101501-${String(i + 1).padStart(2, '0')}`,
    batchId: '22101501',
    productId: 'P0003',
    issuedAt: '2026-10-15T15:40'
  })),
  ...Array.from({ length: 40 }, (_, i) => ({
    code: `QR-22100801-${String(i + 1).padStart(2, '0')}`,
    batchId: '22100801',
    productId: 'P0002',
    issuedAt: '2026-10-08T16:00'
  }))],

  wastage: [
  { id: 'W0002', date: '2026-10-15', kind: 'qc' as const, productId: 'P0003', qty: 6, cost: 4200, note: 'Failed QC inspection', user: 'Ko Aung', sourceBatchId: '22101501', qcRecordId: 'QC-22101501' },
  { id: 'W0001', date: '2026-10-11', kind: 'raw' as const, materialId: 'R0004', qty: 2, cost: 1800, note: 'Damp bags', user: 'Super Admin 1' }],

  customers: [
  { id: 'C001', name: 'Daw Aye Aye', type: 'retail', email: 'aye@example.com', phone: '09 250 110 001', address: 'Kamayut' },
  { id: 'C002', name: 'U Myint Oo', type: 'wholesale', email: 'myint@example.com', phone: '09 430 220 114', address: 'Mandalay' },
  { id: 'C003', name: 'Shwe Distribution', type: 'distributor', email: 'hello@shwedist.com', phone: '09 790 880 221', address: 'Yangon' }],

  orders: [
  { id: 'SO-1022-001', date: '2026-10-22', customerId: 'C001', status: 'Draft', lines: [{ productId: 'P0001', qty: 6, unitPrice: 2500 }] },
  {
    id: 'SO-1021-008',
    date: '2026-10-21',
    customerId: 'C002',
    status: 'Confirmed',
    lines: [{ productId: 'P0001', qty: 8, unitPrice: 2500 }, { productId: 'P0002', qty: 8, unitPrice: 1500 }]
  },
  { id: 'SO-1021-003', date: '2026-10-21', customerId: 'C003', status: 'Packed', lines: [{ productId: 'P0001', qty: 12, unitPrice: 2500 }] },
  { id: 'SO-1012-011', date: '2026-10-12', customerId: 'C001', status: 'Invoiced', lines: [{ productId: 'P0002', qty: 12, unitPrice: 1500 }] }],

  invoices: [
  {
    id: 'INV-1012-004',
    orderId: 'SO-1012-011',
    date: '2026-10-12',
    customer: { id: 'C001', name: 'Daw Aye Aye', address: 'Kamayut', phone: '09 250 110 001' },
    lines: [{ productId: 'P0002', name: 'Fried snack', unit: 'pack', qty: 12, unitPrice: 1500 }],
    total: 18000,
    payments: [{ id: 'PAY-0001', date: '2026-10-13', method: 'Cash', amount: 18000 }]
  }],

  activity: [
  { id: 'a12', at: '2026-10-22T15:34', user: 'Super Admin 1', action: 'Login', details: 'Successful sign-in', detailKey: 'Successful sign-in' },
  { id: 'a11', at: '2026-10-22T09:12', user: 'Ma Hla', action: 'Batch planned', details: '22102201 Soft bread × 25', detailKey: '{id} {name} × {qty}', detailParams: { id: '22102201', name: 'Soft bread', qty: 25 } },
  { id: 'a10', at: '2026-10-21T14:05', user: 'Su Mon', action: 'Order packed', details: 'SO-1021-003 for Shwe Distribution', detailKey: '{id} for {name}', detailParams: { id: 'SO-1021-003', name: 'Shwe Distribution' } },
  { id: 'a9', at: '2026-10-21T11:20', user: 'Su Mon', action: 'Order confirmed', details: 'SO-1021-008 for U Myint Oo · stock reserved', detailKey: '{id} for {name} · stock reserved', detailParams: { id: 'SO-1021-008', name: 'U Myint Oo' } },
  { id: 'a8', at: '2026-10-21T08:40', user: 'Ma Hla', action: 'Batch started', details: '22102101 Fried snack × 30 · used Palm oil 3 liter, Wheat flour 4.5 kg, Salt 0.3 kg', detailKey: '{id} {name} × {qty} · used {materials}', detailParams: { id: '22102101', name: 'Fried snack', qty: 30, materials: 'Palm oil 3 liter, Wheat flour 4.5 kg, Salt 0.3 kg' } },
  { id: 'a7', at: '2026-10-20T16:10', user: 'Ko Aung', action: 'QC pass', details: '22102001 Butter biscuit: 40 passed, 0 failed · 40 QR codes issued', detailKey: '{id} {name}: {passed} passed, {failed} failed · {codes} QR codes issued', detailParams: { id: '22102001', name: 'Butter biscuit', passed: 40, failed: 0, codes: 40 } },
  { id: 'a6', at: '2026-10-19T08:30', user: 'Ma Hla', action: 'Sent to QC', details: '22101901 Soft bread × 20', detailKey: '{id} {name} × {qty}', detailParams: { id: '22101901', name: 'Soft bread', qty: 20 } },
  { id: 'a5', at: '2026-10-18T10:02', user: 'Super Admin 1', action: 'Purchase', details: 'R0001 Sugar · 50 kg @ 1,900 MMK', detailKey: '{id} {name} · {qty} {unit} @ {price}', detailParams: { id: 'R0001', name: 'Sugar', qty: '50', unit: 'kg', price: '1,900 MMK' } },
  { id: 'a4', at: '2026-10-15T15:40', user: 'Ko Aung', action: 'QC pass', details: '22101501 Soft bread: 14 passed, 6 failed · 14 QR codes issued · 4,200 MMK to QC Failed wastage', detailKey: '{id} {name}: {passed} passed, {failed} failed · {codes} QR codes issued · {cost} to QC Failed wastage', detailParams: { id: '22101501', name: 'Soft bread', passed: 14, failed: 6, codes: 14, cost: '4,200 MMK' } },
  { id: 'a3', at: '2026-10-13T13:30', user: 'Su Mon', action: 'Payment received', details: 'INV-1012-004 · 18,000 MMK Cash', detailKey: '{id} · {amount} {method}', detailParams: { id: 'INV-1012-004', amount: '18,000 MMK', method: 'Cash' } },
  { id: 'a2', at: '2026-10-11T09:15', user: 'Super Admin 1', action: 'Wastage', details: 'R0004 Salt · 2 kg · 1,800 MMK', detailKey: '{id} {name} · {qty} {unit} · {cost}', detailParams: { id: 'R0004', name: 'Salt', qty: '2', unit: 'kg', cost: '1,800 MMK' } },
  { id: 'a1', at: '2026-10-08T16:00', user: 'Ko Aung', action: 'QC pass', details: '22100801 Fried snack: 40 passed, 0 failed · 40 QR codes issued', detailKey: '{id} {name}: {passed} passed, {failed} failed · {codes} QR codes issued', detailParams: { id: '22100801', name: 'Fried snack', passed: 40, failed: 0, codes: 40 } }],

  factory: {
    name: 'Golden Harvest Foods',
    address: 'No. 18, Industrial Zone, Hlaing Tharyar, Yangon',
    phone: '09 420 118 226',
    logo: null
  }
};