import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { PaginationParams } from '@/types/common.types';

export interface ShipmentItem {
  id: string;
  trackingNumber: string;
  carrier: string;
  origin: string;
  destination: string;
  status: 'PENDING' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED';
  estimatedDelivery?: string;
  shippingCost: number;
}

export const LOGISTICS_KEYS = {
  shipments: (params?: PaginationParams) => ['logistics', 'shipments', params] as const,
};

export function useShipments(params?: PaginationParams) {
  return useQuery({
    queryKey: LOGISTICS_KEYS.shipments(params),
    queryFn: async () => {
      const res = await api.get<{ data: ShipmentItem[]; total: number }>(
        '/logistics/shipments',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<ShipmentItem>) => {
      const res = await api.post<ShipmentItem>('/logistics/shipments', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logistics', 'shipments'] });
    },
  });
}
