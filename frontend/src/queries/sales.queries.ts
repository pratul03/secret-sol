import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { SalesOrderItem, SalesInvoiceItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const SALES_KEYS = {
  orders: (params?: PaginationParams) => ['sales', 'orders', params] as const,
  order: (id: string) => ['sales', 'orders', id] as const,
  invoices: (params?: PaginationParams) => ['sales', 'invoices', params] as const,
  invoice: (id: string) => ['sales', 'invoices', id] as const,
};

export function useSalesOrders(params?: PaginationParams) {
  return useQuery({
    queryKey: SALES_KEYS.orders(params),
    queryFn: async () => {
      const res = await api.get<{ data: SalesOrderItem[]; total: number }>(
        '/sales/orders',
        { params }
      );
      return res.data;
    },
  });
}

export function useSalesInvoices(params?: PaginationParams) {
  return useQuery({
    queryKey: SALES_KEYS.invoices(params),
    queryFn: async () => {
      const res = await api.get<{ data: SalesInvoiceItem[]; total: number }>(
        '/sales/invoices',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreateSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<SalesOrderItem>) => {
      const res = await api.post<SalesOrderItem>('/sales/orders', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales', 'orders'] });
    },
  });
}
