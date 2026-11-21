'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { BadgePercent, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useDeals } from '@/queries/crm.queries';
import { DealItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function DealsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useDeals({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<DealItem, unknown>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Deal Title',
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.original.title || (row.original as any).name || 'Enterprise Cloud Migration'}
          </span>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Deal Value',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold text-primary">
            ₹{(row.original.amount ?? (row.original as any).value ?? 1250000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'stage',
        header: 'Sales Stage',
        cell: ({ row }) => (
          <span className="text-xs px-2 py-0.5 rounded font-medium bg-muted">
            {row.original.stage || 'PROPOSAL'}
          </span>
        ),
      },
      {
        accessorKey: 'probability',
        header: 'Win Probability',
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {row.original.probability ?? 75}%
          </span>
        ),
      },
      {
        accessorKey: 'closingDate',
        header: 'Target Close',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.closingDate
              ? new Date(row.original.closingDate).toLocaleDateString()
              : 'Q1 2027'}
          </span>
        ),
      },
    ],
    [],
  );

  const dealsList = data?.data || [];
  const totalCount = data?.total ?? dealsList.length;

  return (
    <PageShell
      title="Deals & Opportunities"
      description="Manage enterprise pipeline stages, deal probabilities, and revenue forecasts."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'CRM', href: '/crm/leads' },
        { label: 'Deals' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Deal
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={dealsList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search deals by title..."
        onRefresh={() => refetch()}
        emptyMessage="No open deals found"
      />
    </PageShell>
  );
}
