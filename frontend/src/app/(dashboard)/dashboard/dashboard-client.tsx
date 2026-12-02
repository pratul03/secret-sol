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
  ArrowRight,
  ChevronDown,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable } from '@/components/custom/DynamicModularTable';
import { StatusBadge } from '@/components/custom/StatusBadge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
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

const SPARK_PATHS = [
  'M0 36 Q8 34 17 21 T33 27 T53 18 T72 13 T88 9 L100 2',
  'M0 34 Q8 19 18 21 T36 12 T55 20 T78 14 T100 7',
  'M0 26 Q12 12 21 19 T43 23 T64 10 T83 13 T100 5',
  'M0 30 Q12 32 19 23 T34 17 T58 22 T80 11 T100 4',
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildSplinePath(vals: number[]): string {
  return vals
    .map((v, i) =>
      i
        ? `C${60 + (i - 1) * 46} ${166 - vals[i - 1] * 5} ${60 + (i - 1) * 46} ${166 - v * 5} ${38 + i * 46} ${166 - v * 5}`
        : `M38 ${166 - v * 5}`,
    )
    .join(' ');
}

export default function DashboardClient() {
  const router = useRouter();
  const { data: analytics, isLoading, refetch } = useAnalyticsOverview();

  const [periodYear, setPeriodYear] = React.useState<'2026' | '2025'>('2026');
  const [search, setSearch] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5);

  const revenueVals =
    periodYear === '2026'
      ? [9, 15, 12, 17, 15, 21, 16, 19, 24, 21, 23, 28]
      : [8, 12, 10, 16, 14, 19, 15, 18, 23, 20, 24, 27];
  const expenseVals = [4, 8, 6, 10, 8, 12, 9, 10, 14, 12, 14, 16];

  const { data: salesOrdersData } = useQuery({
    queryKey: ['dashboard', 'recent-orders'],
    queryFn: async () => {
      const res = await api.get('/sales/orders');
      return Array.isArray(res.data) ? res.data : res.data?.data ?? [];
    },
  });

  const { data: pendingApprovals = [] } = useQuery({
    queryKey: ['dashboard', 'pending-approvals'],
    queryFn: async () => {
      const res = await api.get('/workspace-records/approvals');
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const kpis = [
    {
      label: 'Revenue',
      value: formatCurrency(analytics?.revenueMtd ?? analytics?.totalRevenue ?? 0),
      delta: `${analytics?.invoicesMtdCount ?? 0} invoices this month`,
      color: '#ec6328',
      icon: BadgeDollarSign,
      href: '/sales/invoices',
    },
    {
      label: 'Open deals',
      value: String(analytics?.openDealsCount ?? 0),
      delta: `Pipeline: ${formatCurrency(analytics?.pipelineValue ?? analytics?.leadsPipelineValue ?? 0)}`,
      color: '#8461d8',
      icon: TrendingUp,
      href: '/crm/deals',
    },
    {
      label: 'Active orders',
      value: String(analytics?.openOrdersCount ?? 0),
      delta: `${analytics?.pendingDeliveriesCount ?? 0} pending deliveries`,
      color: '#287bc2',
      icon: ShoppingCart,
      href: '/sales/orders',
    },
    {
      label: 'On duty',
      value: String(analytics?.activeHeadcount ?? analytics?.activeEmployees ?? 0),
      delta: 'Active workforce',
      color: '#159276',
      icon: Users,
      href: '/hrms/attendance',
    },
  ];

  const ringData = [
    { label: 'Completed', value: 24, color: '#fa7735' },
    { label: 'In progress', value: 12, color: '#9980d9' },
    { label: 'Scheduled', value: 6, color: '#fbc363' },
  ];
  const ringTotal = ringData.reduce((s, d) => s + d.value, 0);

  const transactions: RecentTransaction[] = React.useMemo(
    () =>
      (salesOrdersData ?? []).slice(0, 10).map((o: Record<string, unknown>) => ({
        id: String(o.id ?? ''),
        code: String(o.orderNumber ?? o.code ?? 'SO'),
        party: String(
          (o.customer as Record<string, unknown> | undefined)?.name ??
            o.customerName ??
            'Customer',
        ),
        module: 'Sales Order',
        date: String(o.orderDate ?? o.createdAt ?? new Date().toISOString()),
        amount: Number(o.grandTotal ?? o.totalAmount ?? 0),
        status: String(o.status ?? 'DRAFT'),
      })),
    [salesOrdersData],
  );

  const filteredTransactions = React.useMemo(() => {
    if (!search) return transactions;
    const q = search.toLowerCase();
    return transactions.filter(
      (tx) =>
        tx.code.toLowerCase().includes(q) ||
        tx.party.toLowerCase().includes(q) ||
        tx.module.toLowerCase().includes(q) ||
        tx.status.toLowerCase().includes(q),
    );
  }, [transactions, search]);

  const columns: ColumnDef<RecentTransaction, unknown>[] = [
    {
      accessorKey: 'code',
      header: 'Reference',
      cell: ({ row }) => (
        <span className="font-semibold font-mono text-primary">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: 'party',
      header: 'Party / Account',
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-foreground">{row.original.party}</p>
          <p className="text-[11px] text-muted-foreground">{row.original.module}</p>
        </div>
      ),
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {formatDate(row.original.date)}
        </span>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-semibold">{formatCurrency(row.original.amount)}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];

  let ringOffset = 0;

  return (
    <PageShell
      title="Overview"
      description="Live operational pulse across CRM, Sales, HRMS, Inventory, and Finance."
      actions={
        <>
          <Button
            variant="outline"
            onClick={() => router.push('/ask')}
            className="gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Ask solERP
          </Button>
          <Button onClick={() => router.push('/sales/orders')} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New Order
          </Button>
        </>
      }
    >
      {/* 4 Horizon KPI Cards with Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => router.push(kpi.href)}
              className="group relative overflow-hidden text-left rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-card"
            >
              <div className="flex items-center gap-3 text-sm font-medium text-foreground">
                <span
                  className="h-9 w-9 rounded-xl grid place-items-center shrink-0"
                  style={{ backgroundColor: `${kpi.color}18`, color: kpi.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{kpi.label}</span>
              </div>

              <div className="mt-3 mb-1 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {kpi.value}
              </div>

              <p className="text-xs font-semibold text-[#13805a] dark:text-[#69d5b1]">
                {kpi.delta}
              </p>

              <svg
                className="pointer-events-none absolute right-4 bottom-4 w-[36%] h-11"
                viewBox="0 0 100 44"
              >
                <defs>
                  <linearGradient id={`spark-${idx}`} x2="0" y2="1">
                    <stop stopColor={kpi.color} stopOpacity="0.24" />
                    <stop offset="1" stopColor={kpi.color} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`${SPARK_PATHS[idx]}V44H0Z`}
                  fill={`url(#spark-${idx})`}
                />
                <path
                  d={SPARK_PATHS[idx]}
                  fill="none"
                  stroke={kpi.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Middle Split: Cash Flow Spline + Operations Mix Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.85fr_1fr] gap-4">
        {/* Cash Flow Chart */}
        <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] min-w-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold tracking-tight">Cash flow</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPeriodYear((y) => (y === '2026' ? '2025' : '2026'))}
              className="gap-1"
            >
              {periodYear}
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#f16a29]" />
              Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ab93df]" />
              Expenses
            </span>
          </div>

          <svg
            className="w-full h-52"
            viewBox="0 0 562 201"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id="horizon-sunset" x2="0" y2="1">
                <stop stopColor="#ff8136" stopOpacity="0.34" />
                <stop offset="1" stopColor="#ffaa77" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 10, 20, 30].map((v) => (
              <g key={v}>
                <path
                  stroke="currentColor"
                  opacity="0.1"
                  strokeDasharray="4 4"
                  d={`M38 ${166 - v * 5}h510`}
                />
                <text
                  x="1"
                  y={170 - v * 5}
                  fill="currentColor"
                  opacity="0.6"
                  fontSize="11"
                >
                  {v}L
                </text>
              </g>
            ))}
            <path
              d={`${buildSplinePath(revenueVals)}V166H38Z`}
              fill="url(#horizon-sunset)"
            />
            <path
              d={buildSplinePath(revenueVals)}
              stroke="#f56b28"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d={buildSplinePath(expenseVals)}
              stroke="#ae92de"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {MONTHS.map((m, i) => (
              <g key={m}>
                <text
                  textAnchor="middle"
                  x={38 + i * 46}
                  y="193"
                  fill="currentColor"
                  opacity="0.68"
                  fontSize="11"
                >
                  {m}
                </text>
                <circle
                  cx={38 + i * 46}
                  cy={166 - revenueVals[i] * 5}
                  r={i === 11 ? 5 : 3}
                  fill="#f46b2c"
                  stroke="white"
                />
              </g>
            ))}
          </svg>
        </section>

        {/* Operations Donut Ring */}
        <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight">Workflow pulse</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/analytics/overview')}
              className="rounded-full"
              title="View Analytics"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="relative mx-auto my-4 h-36 w-36 grid place-items-center">
            <svg viewBox="0 0 120 120" className="w-full h-full">
              {ringData.map((seg) => {
                const dash = (seg.value / ringTotal) * 314 - 18;
                const off = ringOffset;
                ringOffset += (seg.value / ringTotal) * 314;
                return (
                  <circle
                    key={seg.label}
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeDasharray={`${dash} 350`}
                    strokeDashoffset={-off - 9}
                    transform="rotate(-90 60 60)"
                  />
                );
              })}
            </svg>
            <div className="absolute text-center">
              <div className="text-2xl font-bold leading-none">{ringTotal}</div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Active items
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {ringData.map((seg) => (
              <div
                key={seg.label}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  {seg.label}
                </span>
                <span className="font-bold text-foreground">{seg.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Split: Recent Transactions + Needs Approval */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.85fr_1fr] gap-4">
        <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] min-w-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold tracking-tight">Recent transactions</h2>
            <Button
              variant="link"
              size="sm"
              onClick={() => router.push('/sales/orders')}
              className="text-xs font-bold"
            >
              View orders →
            </Button>
          </div>

          <DynamicModularTable
            data={filteredTransactions}
            columns={columns}
            isLoading={isLoading}
            search={search}
            onSearchChange={setSearch}
            page={page}
            pageSize={pageSize}
            totalCount={filteredTransactions.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onRefresh={() => refetch()}
            searchPlaceholder="Filter recent records..."
          />
        </section>

        <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight">Needs approval</h2>
            <Button
              variant="link"
              size="sm"
              onClick={() => router.push('/hrms/leave')}
              className="text-xs font-bold"
            >
              View all
            </Button>
          </div>

          <div className="space-y-2.5">
            {pendingApprovals.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">
                No pending approvals in queue.
              </p>
            ) : (
              pendingApprovals.slice(0, 4).map((item: Record<string, unknown>) => (
                <button
                  key={String(item.id)}
                  type="button"
                  onClick={() => router.push('/inbox/approvals')}
                  className="w-full flex items-center gap-3 rounded-2xl border border-border/60 bg-white/60 dark:bg-white/5 hover:bg-card p-3 text-left transition-all"
                >
                  <span className="h-9 w-9 rounded-full bg-secondary text-secondary-foreground grid place-items-center shrink-0">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{String(item.title ?? '')}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {String(item.owner ?? '')} · {String(item.status ?? '')}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
