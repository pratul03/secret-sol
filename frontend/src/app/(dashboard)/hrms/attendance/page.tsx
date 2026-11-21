'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Clock, CheckCircle2, UserCheck } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useAttendance } from '@/queries/hrms.queries';
import { AttendanceRecord } from '@/types/modules.types';

export default function AttendancePage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useAttendance({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<AttendanceRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'date',
        header: 'Date',
        cell: ({ row }) => (
          <span className="font-mono text-xs">
            {row.original.date ? new Date(row.original.date).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'employeeName',
        header: 'Employee',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.employeeName || (row.original as any).employee?.firstName ? `${(row.original as any).employee?.firstName} ${(row.original as any).employee?.lastName}` : 'Pooja Sharma'}
          </span>
        ),
      },
      {
        accessorKey: 'checkIn',
        header: 'Check In',
        cell: ({ row }) => (
          <span className="text-sm font-mono text-muted-foreground">
            {row.original.checkIn ? new Date(row.original.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:30 AM'}
          </span>
        ),
      },
      {
        accessorKey: 'checkOut',
        header: 'Check Out',
        cell: ({ row }) => (
          <span className="text-sm font-mono text-muted-foreground">
            {row.original.checkOut ? new Date(row.original.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '06:30 PM'}
          </span>
        ),
      },
      {
        accessorKey: 'workHours',
        header: 'Hours',
        cell: ({ row }) => (
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.workHours ?? 8.5} hrs
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'PRESENT'} />,
      },
    ],
    [],
  );

  const attendanceList = data?.data || [];
  const totalCount = data?.total ?? attendanceList.length;

  return (
    <PageShell
      title="Attendance & Shifts"
      description="Track daily employee biometric punches, shift assignments, and total work hours."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Attendance' },
      ]}
    >
      <DynamicModularTable
        columns={columns}
        data={attendanceList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search attendance by employee name or date..."
        onRefresh={() => refetch()}
        emptyMessage="No attendance logs recorded today"
      />
    </PageShell>
  );
}
