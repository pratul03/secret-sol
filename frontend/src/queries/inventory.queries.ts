import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ProductItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const INVENTORY_KEYS = {
  products: (params?: PaginationParams) => ['inventory', 'products', params] as const,
  warehouses: ['inventory', 'warehouses'] as const,
  categories: ['inventory', 'categories'] as const,
  uoms: ['inventory', 'uoms'] as const,
};

export interface WarehouseItem {
  id: string;
  code: string;
  name: string;
  address?: string;
  city?: string;
  isActive: boolean;
}

export interface UomItem {
  id: string;
  name: string;
  symbol: string;
  isDefault?: boolean;
}

export interface CategoryItem {
  id: string;
  name: string;
  code: string;
  description?: string;
  parentId?: string | null;
}

export interface CreateProductInput {
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  categoryId?: string;
  uomId: string;
  taxRateId?: string;
  hsnCode?: string;
  costPrice?: number;
  sellingPrice?: number;
  isStocked?: boolean;
  reorderLevel?: number;
  reorderQuantity?: number;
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

export function useCategories() {
  return useQuery({
    queryKey: INVENTORY_KEYS.categories,
    queryFn: async () => {
      const res = await api.get<CategoryItem[]>('/inventory/categories');
      return res.data;
    },
  });
}

export function useUoms() {
  return useQuery({
    queryKey: INVENTORY_KEYS.uoms,
    queryFn: async () => {
      const res = await api.get<UomItem[]>('/inventory/uom');
      return res.data;
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateProductInput) => {
      const res = await api.post<ProductItem>('/inventory/products', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory', 'products'] });
    },
  });
}
