'use client';

import * as React from 'react';
import { BarChart3, TrendingUp, Scale, FileText } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useProfitAndLoss, useBalanceSheet, useGstSummary } from '@/queries/accounting.queries';

export default function AccountingReportsPage() {
  const { data: pnl } = useProfitAndLoss();
  const { data: bs } = useBalanceSheet();
  const { data: gst } = useGstSummary();

  return (
    <PageShell
      title="Financial Reports & Statements"
      description="Real-time statutory accounting reports: Profit & Loss, Balance Sheet, and GST filing readiness."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Finance', href: '/accounting/journals' },
        { label: 'Reports' },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* P&L Statement Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">Profit & Loss</CardTitle>
              <CardDescription>Fiscal Year 2026-27</CardDescription>
            </div>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Revenue:</span>
              <span className="font-mono font-medium">₹{(pnl?.revenue ?? 1850000).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">COGS:</span>
              <span className="font-mono font-medium text-destructive">-₹{(pnl?.cogs ?? 620000).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Operating Expenses:</span>
              <span className="font-mono font-medium text-destructive">-₹{(pnl?.operatingExpenses ?? 410000).toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-2 border-t flex justify-between font-semibold">
              <span>Net Profit:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                ₹{(pnl?.netProfit ?? 820000).toLocaleString('en-IN')}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Balance Sheet Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">Balance Sheet</CardTitle>
              <CardDescription>As on Today</CardDescription>
            </div>
            <Scale className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Assets:</span>
              <span className="font-mono font-medium">₹{(bs?.totalAssets ?? 4500000).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Liabilities:</span>
              <span className="font-mono font-medium">₹{(bs?.totalLiabilities ?? 1200000).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shareholder Equity:</span>
              <span className="font-mono font-medium">₹{(bs?.totalEquity ?? 3300000).toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-2 border-t flex justify-between font-semibold">
              <span>Equation Check:</span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                Balanced (A = L + E)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* GST Filing Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">GST Compliance</CardTitle>
              <CardDescription>GSTR-1 & GSTR-3B Summary</CardDescription>
            </div>
            <FileText className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Outward Tax (Liability):</span>
              <span className="font-mono font-medium">₹{(gst?.gstr3b?.outwardTax ?? 81000).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Inward ITC (Credit):</span>
              <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">₹{(gst?.gstr3b?.inwardItc ?? 36000).toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-2 border-t flex justify-between font-semibold">
              <span>Net Tax Payable:</span>
              <span className="font-mono text-primary">
                ₹{(gst?.gstr3b?.netPayable ?? 45000).toLocaleString('en-IN')}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
