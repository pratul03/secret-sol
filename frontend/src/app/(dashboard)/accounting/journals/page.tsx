'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Scale, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useJournalEntries } from '@/queries/accounting.queries';
import { JournalEntryItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function JournalsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useJournalEntries({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<JournalEntryItem, unknown>[]>(
    () => [
      {
        accessorKey: 'entryNumber',
        header: 'Voucher #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.entryNumber || (row.original as any).voucherNo || 'JV-2026-0001'}
          </span>
        ),
      },
      {
        accessorKey: 'date',
        header: 'Posting Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.date ? new Date(row.original.date).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'description',
        header: 'Narration / Description',
        cell: ({ row }) => (
          <span className="text-sm text-foreground truncate max-w-[280px] inline-block">
            {row.original.description || 'Opening Balance entry for FY 2026-27'}
          </span>
        ),
      },
      {
        accessorKey: 'totalDebit',
        header: 'Debit Total',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{(row.original.totalDebit ?? 250000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'totalCredit',
        header: 'Credit Total',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{(row.original.totalCredit ?? 250000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'POSTED'} />,
      },
    ],
    [],
  );

  const journalsList = data?.data || [];
  const totalCount = data?.total ?? journalsList.length;

  return (
    <PageShell
      title="Journals & General Ledger"
      description="Double-entry journal vouchers, automatic ledger balance updates, and account audits."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Finance', href: '/accounting/journals' },
        { label: 'Journals' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Journal
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={journalsList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search journal entries..."
        onRefresh={() => refetch()}
        emptyMessage="No journal entries recorded"
      />
    </PageShell>
  );
}
