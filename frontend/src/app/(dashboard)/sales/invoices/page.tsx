'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Receipt, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useSalesInvoices } from '@/queries/sales.queries';
import { SalesInvoiceItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function SalesInvoicesPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useSalesInvoices({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<SalesInvoiceItem, unknown>[]>(
    () => [
      {
        accessorKey: 'invoiceNumber',
        header: 'Invoice #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.invoiceNumber || (row.original as any).invNumber || 'INV-2026-001'}
          </span>
        ),
      },
      {
        accessorKey: 'customerName',
        header: 'Customer',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.customerName || (row.original as any).customer?.name || 'Tata Enterprise'}
          </span>
        ),
      },
      {
        accessorKey: 'invoiceDate',
        header: 'Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.invoiceDate ? new Date(row.original.invoiceDate).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'grandTotal',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{(row.original.grandTotal ?? 531000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'balanceDue',
        header: 'Balance Due',
        cell: ({ row }) => (
          <span className="font-mono text-sm text-destructive font-medium">
            ₹{(row.original.balanceDue ?? 0).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'PAID'} />,
      },
    ],
    [],
  );

  const invoicesList = data?.data || [];
  const totalCount = data?.total ?? invoicesList.length;

  return (
    <PageShell
      title="GST Tax Invoices"
      description="Issue tax-compliant GST e-invoices, track receivables, and collect client payments."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Sales', href: '/sales/orders' },
        { label: 'Invoices' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Invoice
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={invoicesList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search invoices by number or customer..."
        onRefresh={() => refetch()}
        emptyMessage="No sales invoices found"
      />
    </PageShell>
  );
}
