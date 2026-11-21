import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export const RBAC_KEYS = {
  roles: ['rbac', 'roles'] as const,
  permissions: ['rbac', 'permissions'] as const,
};

export interface PermissionItem {
  id: string;
  key: string;
  module: string;
  resource: string;
  action: string;
  description?: string;
}

export interface RolePermissionItem {
  id: string;
  permissionId: string;
  dataScope?: string;
  permission?: PermissionItem;
}

export interface RoleItem {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  isActive?: boolean;
  rolePermissions?: RolePermissionItem[];
  permissions?: string[];
  createdAt?: string;
  updatedAt?: string;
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
      const res = await api.get<PermissionItem[]>('/rbac/permissions');
      return res.data;
    },
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; description?: string }) => {
      const res = await api.post<RoleItem>('/rbac/roles', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RBAC_KEYS.roles });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; name?: string; description?: string; isActive?: boolean }) => {
      const res = await api.patch<RoleItem>(`/rbac/roles/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RBAC_KEYS.roles });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/rbac/roles/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RBAC_KEYS.roles });
    },
  });
}

export function useAssignPermission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ roleId, permissionId, dataScope = 'COMPANY' }: { roleId: string; permissionId: string; dataScope?: string }) => {
      const res = await api.post(`/rbac/roles/${roleId}/permissions`, { permissionId, dataScope });
      return res.data;
    },
    onSuccess: (data, variables) => {
      // In-place optimistic cache update avoids full query refetch & UI blinking
      queryClient.setQueryData<RoleItem[]>(RBAC_KEYS.roles, (old) => {
        if (!old) return old;
        return old.map((r) => {
          if (r.id !== variables.roleId) return r;
          const exists = r.rolePermissions?.some(
            (rp) => rp.permissionId === variables.permissionId,
          );
          if (exists) return r;
          return {
            ...r,
            rolePermissions: [
              ...(r.rolePermissions || []),
              {
                id: (data as any)?.id || `perm-${Date.now()}`,
                permissionId: variables.permissionId,
                dataScope: variables.dataScope,
              },
            ],
          };
        });
      });
    },
  });
}

export function useRemovePermission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ roleId, permissionId }: { roleId: string; permissionId: string }) => {
      const res = await api.delete(`/rbac/roles/${roleId}/permissions/${permissionId}`);
      return res.data;
    },
    onSuccess: (_, variables) => {
      // In-place optimistic cache update avoids full query refetch & UI blinking
      queryClient.setQueryData<RoleItem[]>(RBAC_KEYS.roles, (old) => {
        if (!old) return old;
        return old.map((r) => {
          if (r.id !== variables.roleId) return r;
          return {
            ...r,
            rolePermissions: (r.rolePermissions || []).filter(
              (rp) => rp.permissionId !== variables.permissionId,
            ),
          };
        });
      });
    },
  });
}
