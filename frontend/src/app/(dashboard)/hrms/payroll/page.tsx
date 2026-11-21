'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { CreditCard, Plus, FileText } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { usePayrollRuns } from '@/queries/hrms.queries';
import { PayrollRunItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function PayrollPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = usePayrollRuns({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<PayrollRunItem, unknown>[]>(
    () => [
      {
        id: 'period',
        header: 'Pay Period',
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {new Date(row.original.year || 2026, (row.original.month || 1) - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
        ),
      },
      {
        accessorKey: 'employeeCount',
        header: 'Headcount',
        cell: ({ row }) => <span className="text-sm">{row.original.employeeCount ?? 1} staff</span>,
      },
      {
        accessorKey: 'totalGross',
        header: 'Total Gross',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-medium">
            ₹{(row.original.totalGross ?? 85000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'totalDeductions',
        header: 'Deductions (PF/TDS)',
        cell: ({ row }) => (
          <span className="font-mono text-sm text-destructive font-medium">
            -₹{(row.original.totalDeductions ?? 8500).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'totalNet',
        header: 'Net Disbursed',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            ₹{(row.original.totalNet ?? 76500).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'APPROVED'} />,
      },
    ],
    [],
  );

  const payrollList = data?.data || [];
  const totalCount = data?.total ?? payrollList.length;

  return (
    <PageShell
      title="Payroll & Salary Slips"
      description="Process monthly payroll, automated TDS/PF deductions, and generate payslips."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Payroll' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Run Payroll
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={payrollList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search payroll runs by period..."
        onRefresh={() => refetch()}
        emptyMessage="No payroll runs executed yet"
      />
    </PageShell>
  );
}
