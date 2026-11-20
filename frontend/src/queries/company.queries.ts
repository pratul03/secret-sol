import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { CompanyInfo } from '@/types/auth.types';

export const COMPANY_KEYS = {
  detail: ['company', 'detail'] as const,
  branches: ['company', 'branches'] as const,
};

export interface BranchItem {
  id: string;
  name: string;
  code: string;
  address?: string;
  city?: string;
  state?: string;
  isMain: boolean;
}

export function useCompany() {
  return useQuery({
    queryKey: COMPANY_KEYS.detail,
    queryFn: async () => {
      const res = await api.get<CompanyInfo>('/company');
      return res.data;
    },
  });
}

export function useBranches() {
  return useQuery({
    queryKey: COMPANY_KEYS.branches,
    queryFn: async () => {
      const res = await api.get<BranchItem[]>('/branches');
      return res.data;
    },
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<CompanyInfo>) => {
      const res = await api.patch<CompanyInfo>('/company', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COMPANY_KEYS.detail });
    },
  });
}
