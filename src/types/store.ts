export type Role = 'Super Admin' | 'Production Supervisor' | 'QC Officer' | 'Sales';
export type Unit = 'kg' | 'liter' | 'g' | 'piece';
export type UserStatus = 'Active' | 'Disabled';
export type Language = 'en' | 'my';

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  role: Role;
  status: UserStatus;
}

export interface Material {
  id: string;
  name: string;
  unit: Unit;
}

export interface Purchase {
  id: string;
  date: string;
  materialId: string;
  qty: number;
  unitPrice: number;
}

export interface BomLine {
  materialId: string;
  qty: number;
}

export interface Product {
  id: string;
  name: string;
  unit: string;
  price: number;
  bom: BomLine[];
}

export type BatchStatus = 'Planned' | 'In progress' | 'QC Hold' | 'Passed' | 'Failed' | 'Cancelled';

export interface ConsumedLine {
  materialId: string;
  qty: number;
}

export interface Batch {
  id: string;
  productId: string;
  qty: number;
  status: BatchStatus;
  date: string;
  createdBy: string;
  startedAt?: string;
  /** Materials actually drawn from stock when the batch started. */
  consumed?: ConsumedLine[];
  sentToQcAt?: string;
  sentToQcBy?: string;
  closedAt?: string;
}

export interface QcRecord {
  id: string;
  batchId: string;
  result: 'Pass' | 'Fail';
  passedQty: number;
  failedQty: number;
  note: string;
  at: string;
  officer: string;
}

export interface QrCode {
  code: string;
  batchId: string;
  productId: string;
  issuedAt: string;
}

export type WastageKind = 'raw' | 'qc';

export interface Wastage {
  id: string;
  date: string;
  kind: WastageKind;
  materialId?: string;
  productId?: string;
  qty: number;
  cost: number;
  note: string;
  user: string;
  sourceBatchId?: string;
  qcRecordId?: string;
}

export type CustomerType = 'retail' | 'wholesale' | 'distributor';

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  email: string;
  phone: string;
  address: string;
}

export type OrderStatus = 'Draft' | 'Confirmed' | 'Packed' | 'Invoiced' | 'Cancelled';

export interface OrderLine {
  productId: string;
  qty: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  date: string;
  customerId: string;
  status: OrderStatus;
  lines: OrderLine[];
}

export type PaymentMethod = 'Cash' | 'Bank transfer' | 'Mobile pay';

export interface Payment {
  id: string;
  date: string;
  method: PaymentMethod;
  amount: number;
}

export interface InvoiceLine {
  productId: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  orderId: string;
  date: string;
  customer: {id: string;name: string;address: string;phone: string;};
  lines: InvoiceLine[];
  total: number;
  payments: Payment[];
}

export type InvoiceStatus = 'Unpaid' | 'Partial' | 'Paid';

export interface Activity {
  id: string;
  at: string;
  user: string;
  action: string;
  /** English sentence, also used when a backup has no translation key. */
  details: string;
  detailKey?: string;
  detailParams?: Record<string, string | number>;
}

export interface FactoryProfile {
  name: string;
  address: string;
  phone: string;
  logo: string | null;
}

export interface StoreData {
  users: User[];
  materials: Material[];
  purchases: Purchase[];
  products: Product[];
  batches: Batch[];
  qcRecords: QcRecord[];
  qrCodes: QrCode[];
  wastage: Wastage[];
  customers: Customer[];
  orders: Order[];
  invoices: Invoice[];
  activity: Activity[];
  factory: FactoryProfile;
  language: Language;
}