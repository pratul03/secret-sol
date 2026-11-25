'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Briefcase,
  Plus,
  Link2,
  Users,
  Calendar,
  CheckCircle2,
  Star,
  ExternalLink,
  ChevronRight,
  UserCheck,
  Eye,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { JobRequisitionItem, JobApplicationItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import {
  useJobRequisitions,
  useJobApplications,
  useUpdateApplicationStage,
  useAddInterviewScorecard,
} from '@/queries/talent.queries';
import { CreateJobModal } from './components/CreateJobModal';
import { JobMagicLinksModal } from './components/JobMagicLinksModal';
import { InterviewScorecardModal } from './components/InterviewScorecardModal';
import { CandidateDetailSheet } from './components/CandidateDetailSheet';

export default function RecruitmentPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState('pipeline');

  const { data: jobsQueryData, isLoading: jobsLoading } = useJobRequisitions();
  const { data: appsQueryData, isLoading: appsLoading } = useJobApplications();
  const updateStageMutation = useUpdateApplicationStage();
  const addScorecardMutation = useAddInterviewScorecard();

  const displayJobs = React.useMemo(() => jobsQueryData?.data || [], [jobsQueryData]);
  const displayApplications = React.useMemo(() => appsQueryData?.data || [], [appsQueryData]);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [magicLinkJob, setMagicLinkJob] = React.useState<JobRequisitionItem | null>(null);
  const [evaluatingApp, setEvaluatingApp] = React.useState<JobApplicationItem | null>(null);
  const [inspectingApp, setInspectingApp] = React.useState<JobApplicationItem | null>(null);

  const handleStageChange = async (appId: string, newStage: JobApplicationItem['stage']) => {
    try {
      await updateStageMutation.mutateAsync({ id: appId, stage: newStage });
      toast.success(`Candidate moved to ${newStage} stage`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update candidate stage');
    }
  };

  const handleHandoffOnboarding = (app: JobApplicationItem) => {
    toast.success(`Candidate ${app.candidateName} transferred to Candidate Onboarding!`);
    router.push('/hrms/onboarding');
  };

  const handleSaveScorecard = async (appId: string, rating: number, notes: string) => {
    try {
      await addScorecardMutation.mutateAsync({
        id: appId,
        scorecard: {
          technicalRating: rating,
          cultureRating: rating,
          recommendation: rating >= 4 ? 'HIRE' : 'CONSIDER',
          notes,
        },
      });
      toast.success('Interview scorecard saved');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save scorecard');
    }
  };

  // Job Columns
  const jobColumns = React.useMemo<ColumnDef<JobRequisitionItem, unknown>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Job Title',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-semibold text-foreground">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.department} • {row.original.location}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'type',
        header: 'Type',
        cell: ({ row }) => (
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.type}
          </span>
        ),
      },
      {
        accessorKey: 'openings',
        header: 'Headcount',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold">{row.original.openings} Openings</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'PUBLISHED'} />,
      },
      {
        id: 'actions',
        header: 'Syndication',
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs gap-1.5"
            onClick={() => setMagicLinkJob(row.original)}
          >
            <Link2 className="h-3.5 w-3.5 text-primary" />
            Magic Links
          </Button>
        ),
      },
    ],
    [],
  );

  // ATS Pipeline Columns
  const pipelineColumns = React.useMemo<ColumnDef<JobApplicationItem, unknown>[]>(
    () => [
      {
        accessorKey: 'candidateName',
        header: 'Candidate',
        cell: ({ row }) => (
          <div
            className="flex flex-col cursor-pointer group"
            onClick={(e) => {
              e.stopPropagation();
              setInspectingApp(row.original);
            }}
          >
            <span className="font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5">
              {row.original.candidateName}
              <Eye className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
            </span>
            <span className="text-xs text-muted-foreground">{row.original.email}</span>
          </div>
        ),
      },
      {
        accessorKey: 'jobTitle',
        header: 'Applied Role',
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground">{row.original.jobTitle}</span>
        ),
      },
      {
        accessorKey: 'scorecardRating',
        header: 'Scorecard',
        cell: ({ row }) => {
          if (row.original.scorecardRating) {
            return (
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                <Star className="h-3 w-3 fill-amber-500" />
                {row.original.scorecardRating} / 5
              </span>
            );
          }
          return <span className="text-xs text-muted-foreground">Unrated</span>;
        },
      },
      {
        accessorKey: 'stage',
        header: 'Pipeline Stage',
        cell: ({ row }) => <StatusBadge status={row.original.stage || 'APPLIED'} />,
      },
      {
        id: 'actions',
        header: 'ATS Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs gap-1 hover:bg-secondary cursor-pointer"
              onClick={() => setInspectingApp(row.original)}
              title="View full candidate profile & resume"
            >
              <Eye className="h-3 w-3 text-muted-foreground" />
              Profile
            </Button>

            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1 cursor-pointer"
              onClick={() => setEvaluatingApp(row.original)}
            >
              <Star className="h-3 w-3 text-amber-500" />
              Scorecard
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 cursor-pointer">
                  Move Stage ▼
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Advance Candidate</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleStageChange(row.original.id, 'SCREENING')}>
                  Screening Review
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStageChange(row.original.id, 'INTERVIEW')}>
                  Technical Interview
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStageChange(row.original.id, 'OFFER')}>
                  Offer Stage
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleStageChange(row.original.id, 'REJECTED')}
                  className="text-destructive"
                >
                  Reject Candidate
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {row.original.stage === 'OFFER' && (
              <Button
                size="sm"
                className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                onClick={() => handleHandoffOnboarding(row.original)}
              >
                <UserCheck className="h-3 w-3" />
                Onboard
              </Button>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <PageShell
      title="Recruitment & ATS Pipelining"
      description="Manage job requisitions, syndication tracking magic links, candidate stage transitions, and interview scorecards."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Recruitment' },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" className="gap-2" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Job Requisition
          </Button>
        </div>
      }
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Briefcase className="h-4 w-4 text-primary" /> Active Job Openings
          </span>
          <span className="text-2xl font-bold font-mono text-foreground">
            {displayJobs.length} roles
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Users className="h-4 w-4 text-blue-500" /> Inbound Pipeline
          </span>
          <span className="text-2xl font-bold font-mono text-blue-600">
            {displayApplications.length} applicants
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Calendar className="h-4 w-4 text-amber-500" /> In Interview Loop
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600">
            {displayApplications.filter((a) => a.stage === 'INTERVIEW').length} candidates
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Offers Extended
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">
            {displayApplications.filter((a) => a.stage === 'OFFER').length} offers
          </span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 max-w-sm">
          <TabsTrigger value="pipeline" className="gap-2">
            <Users className="h-4 w-4" /> Candidate ATS Pipeline
          </TabsTrigger>
          <TabsTrigger value="jobs" className="gap-2">
            <Briefcase className="h-4 w-4" /> Job Openings ({displayJobs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline">
          <DynamicModularTable
            columns={pipelineColumns}
            data={displayApplications}
            onRowClick={(row) => setInspectingApp(row as JobApplicationItem)}
            emptyMessage="No candidates currently in hiring pipeline"
          />
        </TabsContent>

        <TabsContent value="jobs">
          <DynamicModularTable
            columns={jobColumns}
            data={displayJobs}
            emptyMessage="No active job requisitions published"
          />
        </TabsContent>
      </Tabs>

      {/* Candidate Profile Detail Sheet */}
      <CandidateDetailSheet
        application={inspectingApp}
        open={!!inspectingApp}
        onOpenChange={(open) => !open && setInspectingApp(null)}
        onStageChange={(id, stage) => handleStageChange(id, stage)}
        onOpenScorecard={(app) => {
          setInspectingApp(null);
          setEvaluatingApp(app);
        }}
        onHandoffOnboarding={(app) => {
          setInspectingApp(null);
          handleHandoffOnboarding(app);
        }}
      />

      {/* Create Job Modal */}
      <CreateJobModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={() => {}}
      />

      {/* Syndication Magic Links Modal */}
      <JobMagicLinksModal
        job={magicLinkJob}
        open={!!magicLinkJob}
        onOpenChange={(open) => !open && setMagicLinkJob(null)}
      />

      {/* Scorecard Evaluation Modal */}
      <InterviewScorecardModal
        application={evaluatingApp}
        open={!!evaluatingApp}
        onOpenChange={(open) => !open && setEvaluatingApp(null)}
        onSaveScorecard={handleSaveScorecard}
      />
    </PageShell>
  );
}
