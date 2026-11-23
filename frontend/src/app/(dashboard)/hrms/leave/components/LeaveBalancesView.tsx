'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { DynamicModularTable } from '@/components/custom';
import { LeaveBalanceItem } from '@/types/modules.types';
import { useLeaveBalances } from '@/queries/hrms.queries';
import { Layers, User } from 'lucide-react';

export function LeaveBalancesView() {
  const currentYear = new Date().getFullYear();
  const { data: balances, isLoading, refetch } = useLeaveBalances({ year: currentYear });

  const columns = React.useMemo<ColumnDef<LeaveBalanceItem, unknown>[]>(
    () => [
      {
        id: 'employee',
        header: 'Staff Member',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-semibold text-foreground">
              {row.original.employee?.firstName} {row.original.employee?.lastName}
            </span>
            <span className="text-xs font-mono text-muted-foreground">
              {row.original.employee?.employeeCode}
            </span>
          </div>
        ),
      },
      {
        id: 'leaveType',
        header: 'Leave Category',
        cell: ({ row }) => (
          <span className="font-medium text-xs">
            {row.original.leaveType?.name || 'General Leave'}
          </span>
        ),
      },
      {
        accessorKey: 'allocatedDays',
        header: 'Entitled',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold">{row.original.allocatedDays}d</span>
        ),
      },
      {
        accessorKey: 'usedDays',
        header: 'Consumed',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-amber-600 font-semibold">{row.original.usedDays}d</span>
        ),
      },
      {
        accessorKey: 'pendingDays',
        header: 'In Review',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">{row.original.pendingDays}d</span>
        ),
      },
      {
        accessorKey: 'balanceDays',
        header: 'Available Balance',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-emerald-600 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            {row.original.balanceDays} Days
          </span>
        ),
      },
    ],
    [],
  );

  const balanceList = balances || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            Employee Leave Entitlements & Balances ({currentYear})
          </h3>
          <p className="text-xs text-muted-foreground">
            Year-to-date available, consumed, and pending leave quotas per staff member.
          </p>
        </div>
      </div>

      <DynamicModularTable
        columns={columns}
        data={balanceList}
        isLoading={isLoading}
        onRefresh={() => refetch()}
        emptyMessage="No leave balances computed yet for this financial year"
      />
    </div>
  );
}
