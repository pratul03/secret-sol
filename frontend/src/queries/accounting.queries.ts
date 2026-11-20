import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { JournalEntryItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const ACCOUNTING_KEYS = {
  journals: (params?: PaginationParams) => ['accounting', 'journals', params] as const,
  ledger: (accountId?: string) => ['accounting', 'ledger', accountId] as const,
  pnl: (year?: number) => ['accounting', 'reports', 'pnl', year] as const,
  balanceSheet: (asOf?: string) => ['accounting', 'reports', 'balance-sheet', asOf] as const,
  gst: (period?: string) => ['accounting', 'reports', 'gst', period] as const,
};

export interface ProfitAndLossReport {
  revenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  netProfit: number;
  currency: string;
}

export interface BalanceSheetReport {
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  isBalanced: boolean;
}

export interface GstSummaryReport {
  gstr1: { taxableValue: number; cgst: number; sgst: number; igst: number; totalTax: number };
  gstr3b: { outwardTax: number; inwardItc: number; netPayable: number };
}

export function useJournalEntries(params?: PaginationParams) {
  return useQuery({
    queryKey: ACCOUNTING_KEYS.journals(params),
    queryFn: async () => {
      const res = await api.get<{ data: JournalEntryItem[]; total: number }>(
        '/accounting/journals',
        { params }
      );
      return res.data;
    },
  });
}

export function useProfitAndLoss(year?: number) {
  return useQuery({
    queryKey: ACCOUNTING_KEYS.pnl(year),
    queryFn: async () => {
      const res = await api.get<ProfitAndLossReport>(
        '/accounting/reports/profit-and-loss',
        { params: { year } }
      );
      return res.data;
    },
  });
}

export function useBalanceSheet(asOf?: string) {
  return useQuery({
    queryKey: ACCOUNTING_KEYS.balanceSheet(asOf),
    queryFn: async () => {
      const res = await api.get<BalanceSheetReport>(
        '/accounting/reports/balance-sheet',
        { params: { asOf } }
      );
      return res.data;
    },
  });
}

export function useGstSummary(period?: string) {
  return useQuery({
    queryKey: ACCOUNTING_KEYS.gst(period),
    queryFn: async () => {
      const res = await api.get<GstSummaryReport>(
        '/accounting/reports/gst-summary',
        { params: { period } }
      );
      return res.data;
    },
  });
}
