import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export const RBAC_KEYS = {
  roles: ['rbac', 'roles'] as const,
  permissions: ['rbac', 'permissions'] as const,
};

export interface RoleItem {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
}

export function useRoles() {
  return useQuery({
    queryKey: RBAC_KEYS.roles,
    queryFn: async () => {
      const res = await api.get<RoleItem[]>('/rbac/roles');
      return res.data;
    },
  });
}

export function usePermissions() {
  return useQuery({
    queryKey: RBAC_KEYS.permissions,
    queryFn: async () => {
      const res = await api.get<string[]>('/rbac/permissions');
      return res.data;
    },
  });
}
