export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  phone?: string | null;
  role: string;
  roles?: string[];
  permissions: string[];
  companyId: string;
  branchId?: string | null;
}

export interface CompanyInfo {
  id: string;
  name: string;
  slug: string;
  email?: string;
  currency: string;
  timezone: string;
  gstin?: string;
  logoUrl?: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  companySlug?: string;
}

export interface AuthSession {
  user: UserProfile;
  company: CompanyInfo;
  enabledFeatures: number[];
  accessToken?: string;
}
