import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ProductItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const INVENTORY_KEYS = {
  products: (params?: PaginationParams) => ['inventory', 'products', params] as const,
  productDetail: (id: string) => ['inventory', 'product', id] as const,
  warehouses: ['inventory', 'warehouses'] as const,
  categories: ['inventory', 'categories'] as const,
  uoms: ['inventory', 'uoms'] as const,
  stock: (productId?: string) => ['inventory', 'stock', productId] as const,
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

export interface StockItemDetail {
  id: string;
  warehouseId: string;
  productId: string;
  quantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  lastCountAt?: string;
  warehouse?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface ProductDetailItem extends Omit<ProductItem, 'category'> {
  id: string;
  sku?: string;
  name: string;
  barcode?: string;
  hsnCode?: string;
  description?: string;
  costPrice: number;
  sellingPrice: number;
  reorderLevel: number;
  reorderQuantity?: number;
  isActive?: boolean;
  isStocked?: boolean;
  uomId?: string;
  categoryId?: string;
  uom?: UomItem;
  category?: CategoryItem | string;
  stockItems?: StockItemDetail[];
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

export interface UpdateProductInput {
  id: string;
  name?: string;
  sku?: string;
  barcode?: string;
  description?: string;
  categoryId?: string;
  uomId?: string;
  taxRateId?: string;
  hsnCode?: string;
  costPrice?: number;
  sellingPrice?: number;
  isStocked?: boolean;
  reorderLevel?: number;
  reorderQuantity?: number;
  isActive?: boolean;
}

export interface AdjustStockInput {
  warehouseId: string;
  productId: string;
  newQuantity: number;
  reason?: string;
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

export function useProduct(id?: string) {
  return useQuery({
    queryKey: INVENTORY_KEYS.productDetail(id || ''),
    queryFn: async () => {
      if (!id) return null;
      const res = await api.get<ProductDetailItem>(`/inventory/products/${id}`);
      return res.data;
    },
    enabled: Boolean(id),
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

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateProductInput) => {
      const res = await api.patch<ProductItem>(`/inventory/products/${id}`, payload);
      return res.data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['inventory', 'products'] });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEYS.productDetail(vars.id) });
    },
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AdjustStockInput) => {
      const res = await api.post('/inventory/adjustments', payload);
      return res.data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['inventory', 'products'] });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEYS.productDetail(vars.productId) });
      queryClient.invalidateQueries({ queryKey: ['inventory', 'stock'] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/inventory/products/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory', 'products'] });
    },
  });
}
