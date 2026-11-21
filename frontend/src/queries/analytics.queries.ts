import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface AnalyticsOverview {
  revenueMtd?: number;
  invoicesMtdCount?: number;
  receivablesOutstanding?: number;
  cashInBank?: number;
  activeHeadcount?: number;
  inventoryValuation?: number;
  pipelineValue?: number;
  openDealsCount?: number;
  currency?: string;
  totalRevenue?: number;
  totalExpenses?: number;
  netMargin?: number;
  activeEmployees?: number;
  openOrdersCount?: number;
  pendingDeliveriesCount?: number;
  leadsPipelineValue?: number;
  revenueByMonth?: Array<{ month: string; revenue: number; expenses: number }>;
}

export function useAnalyticsOverview() {
  return useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: async () => {
      const res = await api.get<AnalyticsOverview>('/analytics/overview');
      return res.data;
    },
  });
}
