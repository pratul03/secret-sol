import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { PaginationParams } from '@/types/common.types';

export interface BomItem {
  id: string;
  bomNumber: string;
  productId: string;
  productName?: string;
  quantity: number;
  totalCost: number;
  isActive: boolean;
}

export interface ProductionOrderItem {
  id: string;
  orderNumber: string;
  bomId: string;
  productName?: string;
  quantityToProduce: number;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  startDate: string;
}

export const MANUFACTURING_KEYS = {
  boms: (params?: PaginationParams) => ['manufacturing', 'boms', params] as const,
  orders: (params?: PaginationParams) => ['manufacturing', 'orders', params] as const,
};

export function useBillsOfMaterials(params?: PaginationParams) {
  return useQuery({
    queryKey: MANUFACTURING_KEYS.boms(params),
    queryFn: async () => {
      const res = await api.get<{ data: BomItem[]; total: number }>(
        '/manufacturing/boms',
        { params }
      );
      return res.data;
    },
  });
}

export function useProductionOrders(params?: PaginationParams) {
  return useQuery({
    queryKey: MANUFACTURING_KEYS.orders(params),
    queryFn: async () => {
      const res = await api.get<{ data: ProductionOrderItem[]; total: number }>(
        '/manufacturing/orders',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreateProductionOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<ProductionOrderItem>) => {
      const res = await api.post<ProductionOrderItem>(
        '/manufacturing/orders',
        payload
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['manufacturing', 'orders'] });
    },
  });
}
