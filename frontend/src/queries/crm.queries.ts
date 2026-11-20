import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { LeadItem, DealItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const CRM_KEYS = {
  leads: (params?: PaginationParams) => ['crm', 'leads', params] as const,
  deals: (params?: PaginationParams) => ['crm', 'deals', params] as const,
  deal: (id: string) => ['crm', 'deals', id] as const,
};

export function useLeads(params?: PaginationParams) {
  return useQuery({
    queryKey: CRM_KEYS.leads(params),
    queryFn: async () => {
      const res = await api.get<{ data: LeadItem[]; total: number }>('/crm/leads', {
        params,
      });
      return res.data;
    },
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<LeadItem>) => {
      const res = await api.post<LeadItem>('/crm/leads', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'leads'] });
    },
  });
}

export function useDeals(params?: PaginationParams) {
  return useQuery({
    queryKey: CRM_KEYS.deals(params),
    queryFn: async () => {
      const res = await api.get<{ data: DealItem[]; total: number }>('/crm/deals', {
        params,
      });
      return res.data;
    },
  });
}

export function useUpdateDeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Partial<DealItem>) => {
      const res = await api.patch<DealItem>(`/crm/deals/${id}`, patch);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'deals'] });
    },
  });
}
