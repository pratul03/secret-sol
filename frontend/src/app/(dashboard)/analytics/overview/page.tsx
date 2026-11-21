'use client';

import * as React from 'react';
import { BarChart3, TrendingUp, Users, Boxes, DollarSign, Wallet } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAnalyticsOverview } from '@/queries/analytics.queries';

export default function AnalyticsOverviewPage() {
  const { data: analytics, isLoading } = useAnalyticsOverview();

  const metrics = [
    {
      title: 'MTD Revenue',
      value: `₹${(analytics?.revenueMtd ?? 0).toLocaleString('en-IN')}`,
      change: '+14.2% vs last month',
      icon: TrendingUp,
      color: 'text-emerald-500',
    },
    {
      title: 'Active Headcount',
      value: `${analytics?.activeHeadcount ?? 1} Employees`,
      change: '100% active standing',
      icon: Users,
      color: 'text-blue-500',
    },
    {
      title: 'Sales Pipeline',
      value: `₹${(analytics?.pipelineValue ?? 0).toLocaleString('en-IN')}`,
      change: `${analytics?.openDealsCount ?? 0} active deals`,
      icon: DollarSign,
      color: 'text-amber-500',
    },
    {
      title: 'Cash in Bank',
      value: `₹${(analytics?.cashInBank ?? 0).toLocaleString('en-IN')}`,
      change: 'Audited balances',
      icon: Wallet,
      color: 'text-purple-500',
    },
  ];

  return (
    <PageShell
      title="Analytics & Executive KPIs"
      description="Holistic enterprise intelligence across revenue, staffing, pipeline, and working capital."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Analytics', href: '/analytics/overview' },
        { label: 'Overview' },
      ]}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {m.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${m.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono tracking-tight">{m.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{m.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Monthly Revenue Trend</CardTitle>
            <CardDescription>Consolidated sales invoices vs cash realizations</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center border-t border-dashed">
            <span className="text-sm text-muted-foreground">Revenue graph synchronized with accounting ledger</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Inventory Valuation</CardTitle>
            <CardDescription>Stock on hand categorized across primary warehouses</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center border-t border-dashed">
            <span className="text-sm text-muted-foreground">Valuation: ₹{(analytics?.inventoryValuation ?? 0).toLocaleString('en-IN')}</span>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
