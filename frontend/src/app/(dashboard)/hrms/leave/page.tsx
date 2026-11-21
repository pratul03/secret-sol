'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { CalendarCheck, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useLeaveRequests } from '@/queries/hrms.queries';
import { LeaveRequestItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function LeavePage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useLeaveRequests({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<LeaveRequestItem, unknown>[]>(
    () => [
      {
        accessorKey: 'employeeName',
        header: 'Employee',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.employeeName || 'Pooja Sharma'}
          </span>
        ),
      },
      {
        accessorKey: 'leaveType',
        header: 'Leave Type',
        cell: ({ row }) => (
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.leaveType || 'CASUAL'}
          </span>
        ),
      },
      {
        accessorKey: 'startDate',
        header: 'Start Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.startDate ? new Date(row.original.startDate).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'endDate',
        header: 'End Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.endDate ? new Date(row.original.endDate).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'days',
        header: 'Days',
        cell: ({ row }) => <span className="text-sm font-semibold">{row.original.days ?? 1}</span>,
      },
      {
        accessorKey: 'reason',
        header: 'Reason',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground truncate max-w-[200px] inline-block">
            {row.original.reason || 'Personal leave'}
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

  const leaveList = data?.data || [];
  const totalCount = data?.total ?? leaveList.length;

  return (
    <PageShell
      title="Leave Management"
      description="Review leave applications, balances, approvals, and holiday calendar."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Leave' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Apply Leave
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={leaveList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search leave requests by employee..."
        onRefresh={() => refetch()}
        emptyMessage="No leave requests found"
      />
    </PageShell>
  );
}
