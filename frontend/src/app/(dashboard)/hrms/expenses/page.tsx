'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Receipt,
  Plus,
  Settings2,
  CheckCircle2,
  XCircle,
  CreditCard,
  ExternalLink,
  DollarSign,
  Clock,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import {
  useExpenses,
  useApproveExpenseClaim,
  useRejectExpenseClaim,
  usePayExpenseClaim,
} from '@/queries/hrms.queries';
import { ExpenseClaimItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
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
import { CreateExpenseClaimModal } from './components/CreateExpenseClaimModal';
import { ExpenseCategoriesModal } from './components/ExpenseCategoriesModal';

export default function ExpensesPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = React.useState(false);

  // Reject modal state
  const [rejectingId, setRejectingId] = React.useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = React.useState('');

  const { data, isLoading, refetch } = useExpenses({
    page,
    limit: pageSize,
  });

  const approveMutation = useApproveExpenseClaim();
  const rejectMutation = useRejectExpenseClaim();
  const payMutation = usePayExpenseClaim();

  const handleApprove = async (id: string) => {
    try {
      await approveMutation.mutateAsync(id);
      toast.success('Expense claim approved for reimbursement');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to approve claim');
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
      toast.success('Expense claim rejected');
      setRejectingId(null);
      setRejectionReason('');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reject claim');
    }
  };

  const handlePay = async (id: string) => {
    try {
      await payMutation.mutateAsync(id);
      toast.success('Expense marked as disbursed / paid');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to disburse claim');
    }
  };

  const columns = React.useMemo<ColumnDef<ExpenseClaimItem, unknown>[]>(
    () => [
      {
        accessorKey: 'claimNumber',
        header: 'Claim #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.claimNumber}
          </span>
        ),
      },
      {
        id: 'employeeName',
        header: 'Claimant',
        cell: ({ row }) => {
          const emp = row.original.employee;
          return (
            <div className="flex flex-col">
              <span className="font-medium text-foreground">
                {emp ? `${emp.firstName} ${emp.lastName}` : 'Staff Member'}
              </span>
              {emp?.employeeCode && (
                <span className="font-mono text-[10px] text-muted-foreground">{emp.employeeCode}</span>
              )}
            </div>
          );
        },
      },
      {
        id: 'category',
        header: 'Category',
        cell: ({ row }) => {
          const catName = row.original.category?.name || 'General Expense';
          return (
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted">
              {catName}
            </span>
          );
        },
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-bold text-foreground">
            ₹{Number(row.original.amount).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'claimDate',
        header: 'Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground font-mono">
            {new Date(row.original.claimDate).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: 'receipt',
        header: 'Receipt',
        cell: ({ row }) => {
          if (row.original.receiptUrl) {
            return (
              <a
                href={row.original.receiptUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
              >
                <ExternalLink className="h-3 w-3" />
                View Receipt
              </a>
            );
          }
          return <span className="text-xs text-muted-foreground">—</span>;
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'SUBMITTED'} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const status = row.original.status;
          if (status === 'SUBMITTED' || status === 'DRAFT') {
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
          if (status === 'APPROVED') {
            return (
              <Button
                size="sm"
                className="h-7 text-xs gap-1 bg-blue-600 hover:bg-blue-700"
                onClick={() => handlePay(row.original.id)}
                disabled={payMutation.isPending}
              >
                <CreditCard className="h-3 w-3" />
                Disburse
              </Button>
            );
          }
          return <span className="text-xs text-muted-foreground">—</span>;
        },
      },
    ],
    [],
  );

  const claimList = data?.data || [];
  const totalCount = data?.total ?? claimList.length;

  const totalAmount = claimList.reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const pendingCount = claimList.filter((c) => c.status === 'SUBMITTED').length;
  const approvedAmount = claimList
    .filter((c) => c.status === 'APPROVED')
    .reduce((acc, c) => acc + Number(c.amount || 0), 0);

  return (
    <PageShell
      title="Expenses & Reimbursements"
      description="Track staff expense claims, verify travel receipts, and approve operational disbursements."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Expenses' },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setIsCategoryModalOpen(true)}
          >
            <Settings2 className="h-4 w-4" />
            Spending Caps
          </Button>
          <Button size="sm" className="gap-2" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Submit Claim
          </Button>
        </div>
      }
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Receipt className="h-4 w-4 text-primary" /> Total Claims Filed
          </span>
          <span className="text-2xl font-bold font-mono text-foreground">
            ₹{totalAmount.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Clock className="h-4 w-4 text-amber-500" /> Pending Review
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600">
            {pendingCount} claims
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Ready for Payout
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">
            ₹{approvedAmount.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <CreditCard className="h-4 w-4 text-blue-500" /> Reimbursed to Date
          </span>
          <span className="text-2xl font-bold font-mono text-blue-600">
            ₹{(totalAmount - approvedAmount).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <DynamicModularTable
        columns={columns}
        data={claimList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search expense claims by number or employee..."
        onRefresh={() => refetch()}
        emptyMessage="No expense claims submitted yet"
      />

      {/* Create Claim Modal */}
      <CreateExpenseClaimModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={() => refetch()}
      />

      {/* Spending Caps & Categories Modal */}
      <ExpenseCategoriesModal
        open={isCategoryModalOpen}
        onOpenChange={setIsCategoryModalOpen}
      />

      {/* Rejection Modal */}
      <Dialog open={!!rejectingId} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Expense Claim</DialogTitle>
            <DialogDescription>
              Provide an official reason for rejecting this reimbursement claim.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="expRejectionReason">Reason for Rejection *</Label>
            <Input
              id="expRejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Missing tax invoice receipt, exceeds travel policy cap"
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
