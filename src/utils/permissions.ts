import { navGroups } from '../data/navigation';
import type { Role } from '../types/store';

export type Permission = 'production.operate' | 'products.edit';

const MAP: Record<Permission, Role[]> = {
  'production.operate': ['Super Admin', 'Production Supervisor'],
  'products.edit': ['Super Admin', 'Production Supervisor']
};

export function can(role: Role | undefined, permission: Permission): boolean {
  return !!role && MAP[permission].includes(role);
}

export function canOpenPath(role: Role | undefined, path: string): boolean {
  if (!role) return false;
  const item = navGroups.flatMap((g) => g.items).find((i) => i.path === path);
  return !!item && item.roles.includes(role);
}