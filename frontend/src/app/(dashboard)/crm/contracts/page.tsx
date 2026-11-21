'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { FileSignature, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { Button } from '@/components/ui/button';

interface ContractItem {
  id: string;
  contractNumber: string;
  title: string;
  partyName: string;
  startDate: string;
  endDate: string;
  totalValue: number;
  status: 'DRAFT' | 'ACTIVE' | 'EXPIRED' | 'TERMINATED';
}

export default function ContractsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const contractsData: ContractItem[] = [
    {
      id: '1',
      contractNumber: 'CTR-2026-001',
      title: 'Annual Enterprise Cloud SLA',
      partyName: 'Tata Communications Enterprise',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      totalValue: 3600000,
      status: 'ACTIVE',
    },
  ];

  const columns = React.useMemo<ColumnDef<ContractItem, unknown>[]>(
    () => [
      {
        accessorKey: 'contractNumber',
        header: 'Contract #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.contractNumber}
          </span>
        ),
      },
      {
        accessorKey: 'title',
        header: 'Title & Client',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">{row.original.partyName}</span>
          </div>
        ),
      },
      {
        accessorKey: 'totalValue',
        header: 'Value',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{row.original.totalValue.toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        id: 'validity',
        header: 'Validity Period',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {new Date(row.original.startDate).toLocaleDateString()} - {new Date(row.original.endDate).toLocaleDateString()}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
    ],
    [],
  );

  return (
    <PageShell
      title="Contracts & SLA Agreements"
      description="Manage legally binding client contracts, renewals, and milestone compliance."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'CRM', href: '/crm/leads' },
        { label: 'Contracts' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Draft Contract
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={contractsData}
        totalCount={contractsData.length}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search contracts by title or client..."
        emptyMessage="No contracts found"
      />
    </PageShell>
  );
}
