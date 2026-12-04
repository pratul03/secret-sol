import { create } from 'zustand';

export const FEATURE_CODES = {
  CORE: 100,
  INBOX: 105,
  PORTALS: 110,
  HR_EMPLOYEE: 201,
  HR_ATTENDANCE: 202,
  HR_LEAVE: 203,
  HR_PAYROLL: 204,
  HR_RECRUITMENT: 205,
  HR_PERFORMANCE: 206,
  CRM_LEADS: 301,
  CRM_DEALS: 302,
  CRM_CONTRACTS: 303,
  SALES: 401,
  INVENTORY: 402,
  FIELD_SERVICE: 450,
  PURCHASE: 501,
  MANUFACTURING: 601,
  LOGISTICS: 701,
  ACCOUNTING: 801,
  PROJECTS: 851,
  ANALYTICS: 860,
  ASK_AI: 900,
} as const;

export type FeatureCode = (typeof FEATURE_CODES)[keyof typeof FEATURE_CODES];

export interface FeatureMeta {
  code: number;
  name: string;
  category: string;
  description: string;
  route: string;
  iconName: string;
}

export const FEATURES_REGISTRY: Record<number, FeatureMeta> = {
  [FEATURE_CODES.CORE]: {
    code: FEATURE_CODES.CORE,
    name: 'Core System',
    category: 'System',
    description: 'Companies, branches, users and RBAC',
    route: '/settings',
    iconName: 'Settings',
  },
  [FEATURE_CODES.HR_EMPLOYEE]: {
    code: FEATURE_CODES.HR_EMPLOYEE,
    name: 'Employees',
    category: 'HRMS',
    description: 'Employee profiles and directories',
    route: '/hrms/employees',
    iconName: 'Users',
  },
  [FEATURE_CODES.HR_ATTENDANCE]: {
    code: FEATURE_CODES.HR_ATTENDANCE,
    name: 'Attendance',
    category: 'HRMS',
    description: 'Check-ins, shifts and punch records',
    route: '/hrms/attendance',
    iconName: 'Clock',
  },
  [FEATURE_CODES.HR_LEAVE]: {
    code: FEATURE_CODES.HR_LEAVE,
    name: 'Leave Management',
    category: 'HRMS',
    description: 'Applications, approvals and balances',
    route: '/hrms/leave',
    iconName: 'CalendarCheck',
  },
  [FEATURE_CODES.HR_PAYROLL]: {
    code: FEATURE_CODES.HR_PAYROLL,
    name: 'Payroll',
    category: 'HRMS',
    description: 'Salary structures and payslip generation',
    route: '/hrms/payroll',
    iconName: 'CreditCard',
  },
  [FEATURE_CODES.CRM_LEADS]: {
    code: FEATURE_CODES.CRM_LEADS,
    name: 'Leads & Prospects',
    category: 'CRM',
    description: 'Lead generation and sales funnel',
    route: '/crm/leads',
    iconName: 'Target',
  },
  [FEATURE_CODES.CRM_DEALS]: {
    code: FEATURE_CODES.CRM_DEALS,
    name: 'Deals & Pipeline',
    category: 'CRM',
    description: 'Deal stages and revenue forecasts',
    route: '/crm/deals',
    iconName: 'BadgePercent',
  },
  [FEATURE_CODES.CRM_CONTRACTS]: {
    code: FEATURE_CODES.CRM_CONTRACTS,
    name: 'Contracts',
    category: 'CRM',
    description: 'Client contracts and lifecycle',
    route: '/crm/contracts',
    iconName: 'FileSignature',
  },
  [FEATURE_CODES.SALES]: {
    code: FEATURE_CODES.SALES,
    name: 'Sales & Invoicing',
    category: 'Operations',
    description: 'Orders, quotations, GST invoices and payments',
    route: '/sales/orders',
    iconName: 'TrendingUp',
  },
  [FEATURE_CODES.INVENTORY]: {
    code: FEATURE_CODES.INVENTORY,
    name: 'Inventory & Warehouses',
    category: 'Operations',
    description: 'Stock management, movements and valuations',
    route: '/inventory/products',
    iconName: 'Boxes',
  },
  [FEATURE_CODES.PURCHASE]: {
    code: FEATURE_CODES.PURCHASE,
    name: 'Procurement',
    category: 'Operations',
    description: 'Purchase orders, GRN and supplier bills',
    route: '/purchase/orders',
    iconName: 'ShoppingCart',
  },
  [FEATURE_CODES.MANUFACTURING]: {
    code: FEATURE_CODES.MANUFACTURING,
    name: 'Manufacturing',
    category: 'Operations',
    description: 'BOMs, production orders and work centers',
    route: '/manufacturing/orders',
    iconName: 'Factory',
  },
  [FEATURE_CODES.LOGISTICS]: {
    code: FEATURE_CODES.LOGISTICS,
    name: 'Logistics',
    category: 'Operations',
    description: 'Shipments, carriers and dispatch tracking',
    route: '/logistics/shipments',
    iconName: 'Truck',
  },
  [FEATURE_CODES.ACCOUNTING]: {
    code: FEATURE_CODES.ACCOUNTING,
    name: 'Finance & Accounts',
    category: 'Finance',
    description: 'Double-entry ledger, P&L, balance sheet and GST',
    route: '/accounting/journals',
    iconName: 'Scale',
  },
  [FEATURE_CODES.PROJECTS]: {
    code: FEATURE_CODES.PROJECTS,
    name: 'Projects & Tasks',
    category: 'Operations',
    description: 'Project tracking, milestones and timesheets',
    route: '/projects',
    iconName: 'Briefcase',
  },
  [FEATURE_CODES.ANALYTICS]: {
    code: FEATURE_CODES.ANALYTICS,
    name: 'Analytics & BI',
    category: 'Intelligence',
    description: 'Executive dashboards and KPI metrics',
    route: '/analytics/overview',
    iconName: 'BarChart3',
  },
  [FEATURE_CODES.ASK_AI]: {
    code: FEATURE_CODES.ASK_AI,
    name: 'Ask AI Assistant',
    category: 'Intelligence',
    description: 'Natural language enterprise querying and actions',
    route: '/ask',
    iconName: 'Sparkles',
  },
};

interface FeatureState {
  getFeature: (code: number) => FeatureMeta | undefined;
  listAllFeatures: () => FeatureMeta[];
}

export const useFeatureStore = create<FeatureState>(() => ({
  getFeature: (code: number) => FEATURES_REGISTRY[code],
  listAllFeatures: () => Object.values(FEATURES_REGISTRY),
}));
