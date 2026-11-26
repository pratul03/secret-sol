'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  UserMinus,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Clock,
  Building,
  GraduationCap,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { OffboardingExitItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useOffboardingExits,
  useUpdateExitClearance,
  useFinalizeExit,
  useAlumniProfiles,
} from '@/queries/talent.queries';
import { toast } from 'sonner';
import { ExitClearanceModal } from './components/ExitClearanceModal';
import { RelievingLetterModal } from './components/RelievingLetterModal';

export default function OffboardingPage() {
  const [activeTab, setActiveTab] = React.useState('exits');
  const [clearanceExit, setClearanceExit] = React.useState<OffboardingExitItem | null>(null);
  const [letterExit, setLetterExit] = React.useState<OffboardingExitItem | null>(null);

  const { data: exitsData } = useOffboardingExits();
  const { data: alumniData } = useAlumniProfiles();
  const updateClearanceMutation = useUpdateExitClearance();

  const displayExits = React.useMemo(() => exitsData?.data || [], [exitsData]);
  const displayAlumni = React.useMemo(() => alumniData || [], [alumniData]);

  const handleUpdateClearance = async (
    exitId: string,
    clearances: { it: boolean; finance: boolean; manager: boolean; hr: boolean },
  ) => {
    try {
      await updateClearanceMutation.mutateAsync({
        id: exitId,
        clearances: {
          itClearance: clearances.it,
          financeClearance: clearances.finance,
          managerClearance: clearances.manager,
          hrClearance: clearances.hr,
        },
      });
      toast.success('Clearance status updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update clearance status');
    }
  };

  const columns = React.useMemo<ColumnDef<OffboardingExitItem, unknown>[]>(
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
        accessorKey: 'lastWorkingDay',
        header: 'Last Working Day',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium">
            {new Date(row.original.lastWorkingDay).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </span>
        ),
      },
      {
        id: 'clearances',
        header: 'Clearance Status',
        cell: ({ row }) => {
          const e = row.original;
          return (
            <div className="flex items-center gap-1.5 text-[10px] font-mono">
              <span className={`px-1.5 py-0.5 rounded ${e.itClearance ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>
                IT
              </span>
              <span className={`px-1.5 py-0.5 rounded ${e.financeClearance ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>
                FIN
              </span>
              <span className={`px-1.5 py-0.5 rounded ${e.managerClearance ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>
                MGR
              </span>
              <span className={`px-1.5 py-0.5 rounded ${e.hrClearance ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>
                HR
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Exit Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'IN_CLEARANCE'} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1"
              onClick={() => setClearanceExit(row.original)}
            >
              <ShieldCheck className="h-3 w-3" />
              Clearance
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1"
              onClick={() => setLetterExit(row.original)}
            >
              <FileText className="h-3 w-3" />
              Relieving Letter
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <PageShell
      title="Exits, Offboarding & Alumni"
      description="Manage employee resignation workflows, 4-department clearances (IT, Finance, Manager, HR), and automated relieving letters."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Offboarding' },
      ]}
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <UserMinus className="h-4 w-4 text-primary" /> Active Notice Period
          </span>
          <span className="text-2xl font-bold font-mono text-foreground">
            {displayExits.length} employees
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Clock className="h-4 w-4 text-amber-500" /> Pending Clearances
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600">
            {displayExits.filter((e) => e.status !== 'CLEARED').length} exits
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Clearance Completed
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">
            {displayExits.filter((e) => e.status === 'CLEARED').length} exits
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <GraduationCap className="h-4 w-4 text-blue-500" /> Corporate Alumni
          </span>
          <span className="text-2xl font-bold font-mono text-blue-600">
            {displayAlumni.length} alumni
          </span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 max-w-sm">
          <TabsTrigger value="exits" className="gap-2">
            <UserMinus className="h-4 w-4" /> Resignations & Exits ({displayExits.length})
          </TabsTrigger>
          <TabsTrigger value="alumni" className="gap-2">
            <GraduationCap className="h-4 w-4" /> Alumni Directory ({displayAlumni.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="exits">
          <DynamicModularTable
            columns={columns}
            data={displayExits}
            emptyMessage="No employees currently in exit process"
          />
        </TabsContent>

        <TabsContent value="alumni">
          <div className="border rounded-xl p-4 bg-card space-y-3">
            <h3 className="font-semibold text-sm">Enterprise Alumni Registry</h3>
            <div className="divide-y rounded-lg border text-xs">
              {displayAlumni.map((a: any) => (
                <div key={a.id} className="p-3.5 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-foreground">{a.name || a.employee?.firstName}</span>
                    <span className="font-mono text-[10px] text-muted-foreground ml-2">({a.code || a.employee?.employeeCode || a.employeeId})</span>
                    <p className="text-muted-foreground mt-0.5">{a.department || a.employee?.department?.name || 'Department'} • Tenure: {a.tenure || '2 years'}</p>
                  </div>
                  <span className="text-muted-foreground">Relieved: {a.relievedDate || 'Recent'}</span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Exit Clearance Modal */}
      <ExitClearanceModal
        exit={clearanceExit}
        open={!!clearanceExit}
        onOpenChange={(open) => !open && setClearanceExit(null)}
        onUpdateClearance={handleUpdateClearance}
      />

      {/* Relieving Certificate Modal */}
      <RelievingLetterModal
        exit={letterExit}
        open={!!letterExit}
        onOpenChange={(open) => !open && setLetterExit(null)}
      />
    </PageShell>
  );
}
