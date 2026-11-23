'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  CalendarCheck,
  Plus,
  Settings2,
  CheckCircle2,
  XCircle,
  Layers,
  Calendar,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import {
  useLeaveRequests,
  useApproveLeaveRequest,
  useRejectLeaveRequest,
} from '@/queries/hrms.queries';
import { LeaveRequestItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { ApplyLeaveModal } from './components/ApplyLeaveModal';
import { LeaveTypesModal } from './components/LeaveTypesModal';
import { LeaveBalancesView } from './components/LeaveBalancesView';
import { LeaveCalendarView } from './components/LeaveCalendarView';

export default function LeavePage() {
  const [activeTab, setActiveTab] = React.useState('requests');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  // Modals
  const [isApplyOpen, setIsApplyOpen] = React.useState(false);
  const [isPolicyOpen, setIsPolicyOpen] = React.useState(false);

  // Reject dialog
  const [rejectingId, setRejectingId] = React.useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = React.useState('');

  const { data, isLoading, refetch } = useLeaveRequests({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const approveMutation = useApproveLeaveRequest();
  const rejectMutation = useRejectLeaveRequest();

  const handleApprove = async (id: string) => {
    try {
      await approveMutation.mutateAsync(id);
      toast.success('Leave request approved');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to approve leave request');
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingId || !rejectionReason) {
      toast.error('Please specify a rejection reason');
      return;
    }
    try {
      await rejectMutation.mutateAsync({
        id: rejectingId,
        rejectionReason,
      });
      toast.success('Leave request rejected');
      setRejectingId(null);
      setRejectionReason('');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reject leave request');
    }
  };

  const columns = React.useMemo<ColumnDef<LeaveRequestItem, unknown>[]>(
    () => [
      {
        id: 'employeeName',
        header: 'Employee',
        cell: ({ row }) => {
          const empName = row.original.employee
            ? `${row.original.employee.firstName} ${row.original.employee.lastName}`
            : row.original.employeeName || 'Staff Member';
          const code = row.original.employee?.employeeCode;
          return (
            <div className="flex flex-col">
              <span className="font-medium text-foreground">{empName}</span>
              {code && <span className="font-mono text-[10px] text-muted-foreground">{code}</span>}
            </div>
          );
        },
      },
      {
        id: 'leaveType',
        header: 'Leave Type',
        cell: ({ row }) => {
          const typeName =
            typeof row.original.leaveType === 'object'
              ? (row.original.leaveType as any)?.name
              : row.original.leaveType || 'CASUAL';
          return (
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted">
              {typeName}
            </span>
          );
        },
      },
      {
        accessorKey: 'startDate',
        header: 'Dates',
        cell: ({ row }) => (
          <div className="flex flex-col text-xs font-mono">
            <span>{new Date(row.original.startDate).toLocaleDateString()}</span>
            <span className="text-muted-foreground">to {new Date(row.original.endDate).toLocaleDateString()}</span>
          </div>
        ),
      },
      {
        id: 'days',
        header: 'Days',
        cell: ({ row }) => (
          <span className="text-sm font-semibold">{row.original.totalDays || row.original.days || 1}d</span>
        ),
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
        cell: ({ row }) => <StatusBadge status={row.original.status || 'PENDING'} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          if (row.original.status === 'PENDING') {
            return (
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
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
            );
          }
          return <span className="text-xs text-muted-foreground">—</span>;
        },
      },
    ],
    [],
  );

  const leaveList = data?.data || [];
  const totalCount = data?.total ?? leaveList.length;

  return (
    <PageShell
      title="Leave Management"
      description="Review leave applications, manage employee balances, approve requests, and consult team calendar."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Leave' },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setIsPolicyOpen(true)}
          >
            <Settings2 className="h-4 w-4" />
            Leave Policies
          </Button>
          <Button size="sm" className="gap-2" onClick={() => setIsApplyOpen(true)}>
            <Plus className="h-4 w-4" />
            Apply Leave
          </Button>
        </div>
      }
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 max-w-md">
          <TabsTrigger value="requests" className="gap-2">
            <CalendarCheck className="h-4 w-4" /> Applications
          </TabsTrigger>
          <TabsTrigger value="balances" className="gap-2">
            <Layers className="h-4 w-4" /> Staff Balances
          </TabsTrigger>
          <TabsTrigger value="calendar" className="gap-2">
            <Calendar className="h-4 w-4" /> Team & Holidays
          </TabsTrigger>
        </TabsList>

        <TabsContent value="requests">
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
            searchPlaceholder="Search leave requests by employee or reason..."
            onRefresh={() => refetch()}
            emptyMessage="No leave requests found"
          />
        </TabsContent>

        <TabsContent value="balances">
          <LeaveBalancesView />
        </TabsContent>

        <TabsContent value="calendar">
          <LeaveCalendarView />
        </TabsContent>
      </Tabs>

      {/* Apply Leave Modal */}
      <ApplyLeaveModal
        open={isApplyOpen}
        onOpenChange={setIsApplyOpen}
        onSuccess={() => refetch()}
      />

      {/* Leave Policy Types Modal */}
      <LeaveTypesModal
        open={isPolicyOpen}
        onOpenChange={setIsPolicyOpen}
      />

      {/* Rejection Modal */}
      <Dialog open={!!rejectingId} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Leave Application</DialogTitle>
            <DialogDescription>
              State the reason for not approving this employee leave request.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="rejectionReason">Reason for Rejection *</Label>
            <Input
              id="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Critical release sprint deadline, low team bandwidth"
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
    </PageShell>
  );
}
