import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { PurchaseOrderItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const PURCHASE_KEYS = {
  orders: (params?: PaginationParams) => ['purchase', 'orders', params] as const,
};

export function usePurchaseOrders(params?: PaginationParams) {
  return useQuery({
    queryKey: PURCHASE_KEYS.orders(params),
    queryFn: async () => {
      const res = await api.get<{ data: PurchaseOrderItem[]; total: number }>(
        '/purchase/orders',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<PurchaseOrderItem>) => {
      const res = await api.post<PurchaseOrderItem>('/purchase/orders', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase', 'orders'] });
    },
  });
}
