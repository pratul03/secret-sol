import { create } from 'zustand';
import { UserProfile, CompanyInfo } from '@/types/auth.types';

interface AuthState {
  user: UserProfile | null;
  company: CompanyInfo | null;
  isAuthenticated: boolean;
  enabledFeatures: number[];
  setAuth: (user: UserProfile, company: CompanyInfo, enabledFeatures?: number[]) => void;
  setUser: (user: UserProfile) => void;
  setCompany: (company: CompanyInfo) => void;
  setEnabledFeatures: (features: number[]) => void;
  hasPermission: (permission: string) => boolean;
  hasFeature: (featureCode: number) => boolean;
  hasRole: (role: string) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  company: null,
  isAuthenticated: false,
  enabledFeatures: [100, 201, 202, 203, 204, 301, 302, 303, 401, 402, 501, 601, 701, 801, 851, 860, 900],

  setAuth: (user, company, enabledFeatures) =>
    set({
      user,
      company,
      isAuthenticated: true,
      enabledFeatures: enabledFeatures ?? get().enabledFeatures,
    }),

  setUser: (user) => set({ user }),

  setCompany: (company) => set({ company }),

  setEnabledFeatures: (enabledFeatures) => set({ enabledFeatures }),

  hasPermission: (permission: string) => {
    const user = get().user;
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') return true;
    if (user.permissions?.includes('*')) return true;
    return user.permissions?.includes(permission) ?? false;
  },

  hasFeature: (featureCode: number) => {
    const user = get().user;
    if (user?.role === 'SUPER_ADMIN') return true;
    return get().enabledFeatures.includes(featureCode);
  },

  hasRole: (role: string) => {
    const user = get().user;
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN') return true;
    return user.role === role || (user.roles?.includes(role) ?? false);
  },

  logout: () =>
    set({
      user: null,
      company: null,
      isAuthenticated: false,
    }),
}));
