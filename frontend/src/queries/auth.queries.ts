import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { LoginCredentials, UserProfile, CompanyInfo } from '@/types/auth.types';

export const AUTH_KEYS = {
  current: ['auth', 'current'] as const,
};

export function useCurrentUser() {
  const { setAuth, logout } = useAuthStore();

  return useQuery({
    queryKey: AUTH_KEYS.current,
    queryFn: async () => {
      try {
        const res = await api.get<{
          user: UserProfile;
          company: CompanyInfo;
          enabledFeatures: number[];
        }>('/auth/me');
        if (res.data) {
          setAuth(res.data.user, res.data.company, res.data.enabledFeatures);
        }
        return res.data;
      } catch (err) {
        logout();
        return null;
      }
    },
    enabled:
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/login'),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const res = await api.post<{
        user: UserProfile;
        company: CompanyInfo;
        enabledFeatures: number[];
      }>('/auth/login', credentials);
      return res.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.company, data.enabledFeatures);
      queryClient.setQueryData(AUTH_KEYS.current, data);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();

  return useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSuccess: () => {
      logout();
      queryClient.clear();
      if (typeof window !== 'undefined') {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = '/login';
      }
    },
  });
}
