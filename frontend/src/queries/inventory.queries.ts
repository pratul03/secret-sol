import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ProductItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const INVENTORY_KEYS = {
  products: (params?: PaginationParams) => ['inventory', 'products', params] as const,
  warehouses: ['inventory', 'warehouses'] as const,
};

export interface WarehouseItem {
  id: string;
  code: string;
  name: string;
  address?: string;
  city?: string;
  isActive: boolean;
}

export function useProducts(params?: PaginationParams) {
  return useQuery({
    queryKey: INVENTORY_KEYS.products(params),
    queryFn: async () => {
      const res = await api.get<{ data: ProductItem[]; total: number }>(
        '/inventory/products',
        { params }
      );
      return res.data;
    },
  });
}

export function useWarehouses() {
  return useQuery({
    queryKey: INVENTORY_KEYS.warehouses,
    queryFn: async () => {
      const res = await api.get<WarehouseItem[]>('/inventory/warehouses');
      return res.data;
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<ProductItem>) => {
      const res = await api.post<ProductItem>('/inventory/products', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory', 'products'] });
    },
  });
}
