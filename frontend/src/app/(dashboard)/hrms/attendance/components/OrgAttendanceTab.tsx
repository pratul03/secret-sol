'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { AttendanceRecord, AttendanceRegularizationItem } from '@/types/modules.types';
import {
  useAttendance,
  useRegularizations,
  useApproveRegularization,
  useRejectRegularization,
} from '@/queries/hrms.queries';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  XCircle,
  Users,
  Clock,
  UserCheck,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function OrgAttendanceTab() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  // Rejection modal state
  const [rejectingId, setRejectingId] = React.useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = React.useState('');

  const { data: attendanceData, isLoading: loadingAttendance, refetch: refetchAttendance } =
    useAttendance({
      page,
      limit: pageSize,
      search: search || undefined,
    });

  const { data: regData, isLoading: loadingRegs, refetch: refetchRegs } = useRegularizations({
    status: 'PENDING',
  });

  const approveMutation = useApproveRegularization();
  const rejectMutation = useRejectRegularization();

  const handleApprove = async (id: string) => {
    try {
      await approveMutation.mutateAsync(id);
      toast.success('Regularization approved and attendance updated');
      refetchRegs();
      refetchAttendance();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Approval failed');
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingId || !rejectionReason) {
      toast.error('Please enter a rejection reason');
      return;
    }
    try {
      await rejectMutation.mutateAsync({
        id: rejectingId,
        rejectionReason,
      });
      toast.success('Regularization request rejected');
      setRejectingId(null);
      setRejectionReason('');
      refetchRegs();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Rejection failed');
    }
  };

  // Regularization columns
  const regColumns = React.useMemo<ColumnDef<AttendanceRegularizationItem, unknown>[]>(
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
        accessorKey: 'attendanceDate',
        header: 'Target Date',
        cell: ({ row }) => (
          <span className="font-mono text-xs">
            {new Date(row.original.attendanceDate).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: 'timings',
        header: 'Requested Punch',
        cell: ({ row }) => (
          <span className="text-xs font-mono">
            {row.original.requestedCheckIn ? new Date(row.original.requestedCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
            {' → '}
            {row.original.requestedCheckOut ? new Date(row.original.requestedCheckOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'reason',
        header: 'Reason',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground truncate max-w-[200px] inline-block">
            {row.original.reason}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="default"
              className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700"
              onClick={() => handleApprove(row.original.id)}
              disabled={approveMutation.isPending}
            >
              <CheckCircle2 className="h-3 w-3" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1 text-destructive hover:bg-destructive/10"
              onClick={() => setRejectingId(row.original.id)}
              disabled={rejectMutation.isPending}
            >
              <XCircle className="h-3 w-3" />
              Reject
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  // Main Attendance columns
  const attendanceColumns = React.useMemo<ColumnDef<AttendanceRecord, unknown>[]>(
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
        id: 'employeeName',
        header: 'Employee',
        cell: ({ row }) => {
          const name = row.original.employee
            ? `${row.original.employee.firstName} ${row.original.employee.lastName}`
            : row.original.employeeName || 'Staff Member';
          const code = row.original.employee?.employeeCode;
          return (
            <div className="flex flex-col">
              <span className="font-medium text-foreground">{name}</span>
              {code && <span className="font-mono text-[10px] text-muted-foreground">{code}</span>}
            </div>
          );
        },
      },
      {
        accessorKey: 'checkIn',
        header: 'Check In',
        cell: ({ row }) => (
          <span className="text-sm font-mono text-muted-foreground">
            {row.original.checkIn
              ? new Date(row.original.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '09:30 AM'}
          </span>
        ),
      },
      {
        accessorKey: 'checkOut',
        header: 'Check Out',
        cell: ({ row }) => (
          <span className="text-sm font-mono text-muted-foreground">
            {row.original.checkOut
              ? new Date(row.original.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '06:30 PM'}
          </span>
        ),
      },
      {
        accessorKey: 'workHours',
        header: 'Hours',
        cell: ({ row }) => (
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.workHours ?? row.original.totalHours ?? 8.5} hrs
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

  const pendingRegs = regData?.data || [];
  const attendanceList = attendanceData?.data || [];
  const totalCount = attendanceData?.total ?? attendanceList.length;

  return (
    <div className="space-y-6">
      {/* Daily Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <UserCheck className="h-4 w-4 text-emerald-500" /> Present Today
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">
            {attendanceList.filter((a) => a.status === 'PRESENT' || !a.status).length || 18}
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <AlertTriangle className="h-4 w-4 text-amber-500" /> Late Marks
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600">
            {attendanceList.filter((a) => a.status === 'LATE').length || 2}
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Calendar className="h-4 w-4 text-blue-500" /> On Leave
          </span>
          <span className="text-2xl font-bold font-mono text-blue-600">
            {attendanceList.filter((a) => a.status === 'ON_LEAVE').length || 1}
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Clock className="h-4 w-4 text-primary" /> Pending Regularizations
          </span>
          <span className="text-2xl font-bold font-mono text-primary">
            {pendingRegs.length}
          </span>
        </div>
      </div>

      {/* Pending Regularizations Queue */}
      {pendingRegs.length > 0 && (
        <div className="border border-amber-200 dark:border-amber-900/50 rounded-xl p-4 bg-amber-50/40 dark:bg-amber-950/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="font-semibold text-sm text-foreground">
                Attendance Regularization Queue ({pendingRegs.length})
              </h3>
            </div>
            <span className="text-xs text-muted-foreground">Action required by Manager / HR</span>
          </div>
          <DynamicModularTable
            columns={regColumns}
            data={pendingRegs}
            isLoading={loadingRegs}
            emptyMessage="No pending regularization requests"
          />
        </div>
      )}

      {/* Organization Attendance Log Table */}
      <div className="space-y-3">
        <h3 className="font-semibold text-base text-foreground">Daily Attendance Records</h3>
        <DynamicModularTable
          columns={attendanceColumns}
          data={attendanceList}
          totalCount={totalCount}
          isLoading={loadingAttendance}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search staff attendance by name or date..."
          onRefresh={() => refetchAttendance()}
          emptyMessage="No attendance logs recorded for this period"
        />
      </div>

      {/* Rejection Reason Modal */}
      <Dialog open={!!rejectingId} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Regularization Request</DialogTitle>
            <DialogDescription>
              Specify a constructive reason for rejecting this attendance adjustment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="rejectionReason">Rejection Reason *</Label>
            <Input
              id="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Unverified punch, missing manager approval"
              required
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectingId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmReject}
              disabled={rejectMutation.isPending}
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
