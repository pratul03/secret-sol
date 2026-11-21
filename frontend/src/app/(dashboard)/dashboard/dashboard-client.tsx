'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  TrendingUp,
  Users,
  ShoppingCart,
  BadgeDollarSign,
  Sparkles,
  Plus,
  ArrowUpRight,
  Receipt,
  Boxes,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable } from '@/components/custom/DynamicModularTable';
import { StatusBadge } from '@/components/custom/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { ColumnDef } from '@tanstack/react-table';
import { useAnalyticsOverview } from '@/queries/analytics.queries';

interface RecentTransaction {
  id: string;
  code: string;
  party: string;
  module: string;
  date: string;
  amount: number;
  status: string;
}

export default function DashboardClient() {
  const router = useRouter();
  const { data: analytics, isLoading, refetch } = useAnalyticsOverview();

  const [search, setSearch] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  // Mock / Initial seeded transactions for instant display
  const transactions: RecentTransaction[] = React.useMemo(
    () => [
      {
        id: 'tx-1',
        code: 'SO-2026-0001',
        party: 'Tata Consultancy Services',
        module: 'Sales Order',
        date: '2026-11-20T10:30:00.000Z',
        amount: 245000,
        status: 'APPROVED',
      },
      {
        id: 'tx-2',
        code: 'INV-2026-0042',
        party: 'Infosys Limited',
        module: 'GST Invoice',
        date: '2026-11-19T14:15:00.000Z',
        amount: 118000,
        status: 'PAID',
      },
      {
        id: 'tx-3',
        code: 'PO-2026-0012',
        party: 'Reliance Industrial Supplies',
        module: 'Purchase Order',
        date: '2026-11-18T09:00:00.000Z',
        amount: 87500,
        status: 'PENDING',
      },
      {
        id: 'tx-4',
        code: 'LEAD-2026-0089',
        party: 'Wipro Technologies',
        module: 'CRM Lead',
        date: '2026-11-17T16:45:00.000Z',
        amount: 450000,
        status: 'QUALIFIED',
      },
      {
        id: 'tx-5',
        code: 'SO-2026-0002',
        party: 'HCL Technologies',
        module: 'Sales Order',
        date: '2026-11-16T11:20:00.000Z',
        amount: 62000,
        status: 'DELIVERED',
      },
    ],
    []
  );

  const filteredTransactions = React.useMemo(() => {
    if (!search) return transactions;
    const q = search.toLowerCase();
    return transactions.filter(
      (tx) =>
        tx.code.toLowerCase().includes(q) ||
        tx.party.toLowerCase().includes(q) ||
        tx.module.toLowerCase().includes(q) ||
        tx.status.toLowerCase().includes(q)
    );
  }, [transactions, search]);

  const columns: ColumnDef<RecentTransaction, unknown>[] = [
    {
      accessorKey: 'code',
      header: 'Reference #',
      cell: ({ row }) => (
        <span className="font-semibold font-mono text-primary">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: 'module',
      header: 'Module',
      cell: ({ row }) => (
        <span className="text-xs bg-muted px-2 py-0.5 rounded font-medium">
          {row.original.module}
        </span>
      ),
    },
    {
      accessorKey: 'party',
      header: 'Party / Client',
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{row.original.party}</span>
      ),
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => (
        <span className="text-muted-foreground">{formatDate(row.original.date)}</span>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-mono font-medium">
          {formatCurrency(row.original.amount)}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];

  return (
    <PageShell
      title="Executive Overview"
      description="Real-time KPI indicators, cross-module operations metrics, and business intelligence."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }]}
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/ask')}
            className="gap-1.5"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span>Ask AI</span>
          </Button>
          <Button
            size="sm"
            onClick={() => router.push('/sales/orders')}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>New Sales Order</span>
          </Button>
        </>
      }
    >
      <div className="space-y-2">
        {/* KPI Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total Revenue
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {formatCurrency(analytics?.totalRevenue ?? 1250000)}
              </div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                <ArrowUpRight className="h-3 w-3" />
                <span>+14.2% vs last month</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Active Staff
              </CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {analytics?.activeEmployees ?? 48}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                98% attendance recorded today
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Open Orders
              </CardTitle>
              <ShoppingCart className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {analytics?.openOrdersCount ?? 14}
              </div>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                4 ready for dispatch
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                CRM Pipeline
              </CardTitle>
              <BadgeDollarSign className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {formatCurrency(analytics?.leadsPipelineValue ?? 3840000)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Across 26 active qualified deals
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Launchpad Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Button
            variant="outline"
            onClick={() => router.push('/sales/invoices')}
            className="h-14 flex flex-col items-center justify-center gap-1 border-dashed"
          >
            <Receipt className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">Create Invoice</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => router.push('/inventory/products')}
            className="h-14 flex flex-col items-center justify-center gap-1 border-dashed"
          >
            <Boxes className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">Add Product</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => router.push('/hrms/employees')}
            className="h-14 flex flex-col items-center justify-center gap-1 border-dashed"
          >
            <Users className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">Add Employee</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => router.push('/accounting/journals')}
            className="h-14 flex flex-col items-center justify-center gap-1 border-dashed"
          >
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">Post Journal</span>
          </Button>
        </div>

        {/* Live Operations Activity Table */}
        <Card className="bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Enterprise Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DynamicModularTable
              columns={columns}
              data={filteredTransactions}
              totalCount={filteredTransactions.length}
              isLoading={isLoading}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search transactions, reference, customer..."
              onRefresh={() => refetch()}
            />
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
