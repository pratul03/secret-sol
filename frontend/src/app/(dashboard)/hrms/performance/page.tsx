'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Award,
  Star,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  UserCheck,
  Calendar,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { PerformanceReviewItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  usePerformanceReviews,
  useUpdatePerformanceReview,
  useProbationReviews,
  useUpdateProbationReview,
} from '@/queries/talent.queries';
import { PerformanceReviewModal } from './components/PerformanceReviewModal';

export default function PerformancePage() {
  const [activeTab, setActiveTab] = React.useState('cycles');
  const [selectedReview, setSelectedReview] = React.useState<PerformanceReviewItem | null>(null);

  const { data: reviewsData } = usePerformanceReviews();
  const { data: probationData } = useProbationReviews();
  const updateReviewMutation = useUpdatePerformanceReview();

  const displayReviews = React.useMemo(() => reviewsData?.data || [], [reviewsData]);
  const displayProbations = React.useMemo(() => probationData || [], [probationData]);

  const handleSaveReview = async (id: string, mRating: number, fRating: number) => {
    try {
      await updateReviewMutation.mutateAsync({
        id,
        data: {
          managerRating: mRating,
          finalRating: fRating,
          status: 'COMPLETED',
        },
      });
      toast.success('Appraisal score recorded successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record appraisal score');
    }
  };

  const columns = React.useMemo<ColumnDef<PerformanceReviewItem, unknown>[]>(
    () => [
      {
        accessorKey: 'employeeName',
        header: 'Employee',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-semibold text-foreground">{row.original.employeeName}</span>
            <span className="text-xs font-mono text-muted-foreground">{row.original.employeeCode}</span>
          </div>
        ),
      },
      {
        accessorKey: 'department',
        header: 'Department',
        cell: ({ row }) => <span className="text-xs font-medium">{row.original.department}</span>,
      },
      {
        accessorKey: 'cycleName',
        header: 'Appraisal Cycle',
        cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.cycleName}</span>,
      },
      {
        accessorKey: 'selfRating',
        header: 'Self Score',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium">
            {row.original.selfRating ? `${row.original.selfRating} / 5` : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'finalRating',
        header: 'Final Score',
        cell: ({ row }) => {
          if (row.original.finalRating) {
            return (
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                <Star className="h-3 w-3 fill-emerald-500" />
                {row.original.finalRating} / 5
              </span>
            );
          }
          return <span className="text-xs text-muted-foreground font-mono">Pending</span>;
        },
      },
      {
        accessorKey: 'status',
        header: 'Review Stage',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'SELF_REVIEW'} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs gap-1"
            onClick={() => setSelectedReview(row.original)}
          >
            <Award className="h-3.5 w-3.5 text-primary" />
            Evaluate
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <PageShell
      title="Performance Management (PMS)"
      description="Manage appraisal cycles, KPI worksheet ratings, 360 peer feedback, probation reviews, and improvement plans."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Performance' },
      ]}
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Award className="h-4 w-4 text-primary" /> Active Appraisal Cycle
          </span>
          <span className="text-xl font-bold font-mono text-foreground">FY2026 Annual</span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <TrendingUp className="h-4 w-4 text-emerald-500" /> Avg Org Rating
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">4.42 / 5.0</span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <UserCheck className="h-4 w-4 text-blue-500" /> Completed Reviews
          </span>
          <span className="text-2xl font-bold font-mono text-blue-600">
            {displayReviews.filter((r) => r.status === 'COMPLETED').length} staff
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <AlertTriangle className="h-4 w-4 text-amber-500" /> In Review Queue
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600">
            {displayReviews.filter((r) => r.status !== 'COMPLETED').length} pending
          </span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 max-w-sm">
          <TabsTrigger value="cycles" className="gap-2">
            <Award className="h-4 w-4" /> Appraisals ({displayReviews.length})
          </TabsTrigger>
          <TabsTrigger value="probation" className="gap-2">
            <Calendar className="h-4 w-4" /> Probation Tracking
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cycles">
          <DynamicModularTable
            columns={columns}
            data={displayReviews}
            emptyMessage="No performance review worksheets initiated"
          />
        </TabsContent>

        <TabsContent value="probation">
          <div className="border rounded-xl p-4 bg-card space-y-3">
            <h3 className="font-semibold text-sm">Staff Probation Review Pipeline</h3>
            <div className="divide-y rounded-lg border text-xs">
              {displayProbations.map((staff: any) => (
                <div key={staff.id} className="p-3.5 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-foreground">{staff.name || staff.employee?.firstName}</span>
                    <span className="font-mono text-[10px] text-muted-foreground ml-2">({staff.code || staff.employee?.employeeCode || staff.employeeId})</span>
                    <p className="text-muted-foreground mt-0.5">{staff.department || staff.employee?.department?.name || 'Department'} • Joining: {staff.joiningDate || '2026-01-01'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground">Due: {staff.probationEnd || staff.probationEndDate || '2026-04-01'}</span>
                    <StatusBadge status={staff.status || 'IN_REVIEW'} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Modal */}
      <PerformanceReviewModal
        review={selectedReview}
        open={!!selectedReview}
        onOpenChange={(open) => !open && setSelectedReview(null)}
        onSaveReview={handleSaveReview}
      />
    </PageShell>
  );
}
