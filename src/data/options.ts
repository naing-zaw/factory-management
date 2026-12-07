import type { CustomerType, PaymentMethod, Role, Unit } from '../types/store';

export const unitOptions: Unit[] = ['kg', 'liter', 'g', 'piece'];

export const roleOptions: Role[] = ['Super Admin', 'Production Supervisor', 'QC Officer', 'Sales'];

export const customerTypeOptions: CustomerType[] = ['retail', 'wholesale', 'distributor'];

export const paymentMethodOptions: PaymentMethod[] = ['Cash', 'Bank transfer', 'Mobile pay'];

export const prototypeAccounts = [
{ username: 'admin', password: 'admin123' },
{ username: 'admin2', password: 'admin123' },
{ username: 'production1', password: 'prod123' },
{ username: 'qc1', password: 'qc123' },
{ username: 'sales1', password: 'sales123' }];