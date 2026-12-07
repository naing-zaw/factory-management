import {
  LayoutDashboard,
  Truck,
  Boxes,
  Package,
  Factory,
  ShieldCheck,
  Trash2,
  Contact,
  ClipboardList,
  Receipt,
  DatabaseBackup,
  UserCog,
  Building2,
  type LucideIcon } from
'lucide-react';
import type { Role } from '../types/store';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: Role[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
{
  label: 'Operations',
  items: [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Super Admin', 'Production Supervisor', 'QC Officer', 'Sales'] },
  { label: 'Procurement', path: '/procurement', icon: Truck, roles: ['Super Admin'] },
  { label: 'Inventory', path: '/inventory', icon: Boxes, roles: ['Super Admin', 'Production Supervisor'] },
  { label: 'Products', path: '/products', icon: Package, roles: ['Super Admin', 'Production Supervisor', 'QC Officer'] },
  { label: 'Production', path: '/production', icon: Factory, roles: ['Super Admin', 'Production Supervisor', 'QC Officer'] },
  { label: 'QC', path: '/qc', icon: ShieldCheck, roles: ['Super Admin', 'QC Officer'] },
  { label: 'Wastage', path: '/wastage', icon: Trash2, roles: ['Super Admin', 'QC Officer'] }]

},
{
  label: 'Commercial',
  items: [
  { label: 'Customers', path: '/customers', icon: Contact, roles: ['Super Admin', 'Sales'] },
  { label: 'Orders', path: '/orders', icon: ClipboardList, roles: ['Super Admin', 'Sales'] },
  { label: 'Billing', path: '/billing', icon: Receipt, roles: ['Super Admin', 'Sales'] }]

},
{
  label: 'System',
  items: [
  { label: 'Backup & Activity Logs', path: '/backup', icon: DatabaseBackup, roles: ['Super Admin'] },
  { label: 'Users', path: '/users', icon: UserCog, roles: ['Super Admin'] },
  { label: 'Factory Profile', path: '/factory-profile', icon: Building2, roles: ['Super Admin'] }]

}];