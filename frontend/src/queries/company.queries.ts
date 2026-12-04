import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { CompanyInfo } from '@/types/auth.types';

export const COMPANY_KEYS = {
  detail: ['company', 'detail'] as const,
  branches: ['company', 'branches'] as const,
  branding: ['company', 'branding'] as const,
  modules: ['company', 'modules'] as const,
};

export interface HorizonThemeConfig {
  brandName: string;
  preset: string;
  mode: 'light' | 'dark' | 'system';
  accent: string;
  primary: string;
  darkAccent: string;
  compactSidebar: boolean;
}

export interface CompanyBranding {
  companyId: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  theme: HorizonThemeConfig;
}

export interface FeatureModuleItem {
  name: string;
  code: number;
  key: string;
  requires: number[];
  isEnabled: boolean;
}

export interface BranchItem {
  id: string;
  name: string;
  code: string;
  address?: string;
  city?: string;
  state?: string;
  isMain?: boolean;
  isHQ?: boolean;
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
      const res = await api.get<BranchItem[]>('/company/branches');
      return res.data;
    },
  });
}

export function useBranding() {
  return useQuery({
    queryKey: COMPANY_KEYS.branding,
    queryFn: async () => {
      const res = await api.get<CompanyBranding>('/company/branding');
      return res.data;
    },
  });
}

export function useUpdatePreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<HorizonThemeConfig> & { logoUrl?: string }) => {
      const res = await api.patch<CompanyBranding>('/company/preferences', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COMPANY_KEYS.branding });
      queryClient.invalidateQueries({ queryKey: COMPANY_KEYS.detail });
    },
  });
}

export function useModules() {
  return useQuery({
    queryKey: COMPANY_KEYS.modules,
    queryFn: async () => {
      const res = await api.get<FeatureModuleItem[]>('/company/modules');
      return res.data;
    },
  });
}

export function useToggleModule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { featureCode: number; isEnabled: boolean }) => {
      const res = await api.patch<{ code: number; key: string; isEnabled: boolean }>(
        '/company/modules',
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COMPANY_KEYS.modules });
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
