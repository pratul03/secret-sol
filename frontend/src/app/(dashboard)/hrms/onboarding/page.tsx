'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  UserCheck,
  FileCheck,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { OnboardingCandidateItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import { useCreateEmployee } from '@/queries/hrms.queries';
import {
  useOnboardingCandidates,
  useVerifyCandidateDocs,
  useSignCandidateOffer,
  useConvertCandidateToEmployee,
} from '@/queries/talent.queries';
import { toast } from 'sonner';
import { VerifyDocsModal } from './components/VerifyDocsModal';
import { OfferLetterModal } from './components/OfferLetterModal';

export default function OnboardingPage() {
  const [verifyingCandidate, setVerifyingCandidate] = React.useState<OnboardingCandidateItem | null>(null);
  const [offerCandidate, setOfferCandidate] = React.useState<OnboardingCandidateItem | null>(null);

  const { data: candidatesData } = useOnboardingCandidates();
  const verifyDocsMutation = useVerifyCandidateDocs();
  const signOfferMutation = useSignCandidateOffer();
  const convertCandidateMutation = useConvertCandidateToEmployee();
  const createEmployeeMutation = useCreateEmployee();

  const displayCandidates = React.useMemo(() => candidatesData?.data || [], [candidatesData]);

  const handleVerifyComplete = async (candidateId: string) => {
    try {
      await verifyDocsMutation.mutateAsync(candidateId);
      toast.success('KYC documents verified successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to verify KYC documents');
    }
  };

  const handleSignComplete = async (candidateId: string) => {
    try {
      await signOfferMutation.mutateAsync(candidateId);
      toast.success('Offer letter signed successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record offer signature');
    }
  };

  const handleConvertToEmployee = async (c: OnboardingCandidateItem) => {
    const names = c.fullName.split(' ');
    const firstName = names[0];
    const lastName = names.slice(1).join(' ') || 'Staff';

    try {
      await convertCandidateMutation.mutateAsync(c.id);
      toast.success(`${c.fullName} converted to Active Employee in staff directory!`);
    } catch {
      try {
        await createEmployeeMutation.mutateAsync({
          firstName,
          lastName,
          email: c.email,
          phone: c.phone,
          employeeCode: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
          joiningDate: c.joiningDate,
          status: 'ACTIVE',
        });
        toast.success(`${c.fullName} converted to Active Employee in staff directory!`);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to convert candidate to employee');
      }
    }
  };

  const columns = React.useMemo<ColumnDef<OnboardingCandidateItem, unknown>[]>(
    () => [
      {
        accessorKey: 'fullName',
        header: 'Candidate Name',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-semibold text-foreground">{row.original.fullName}</span>
            <span className="text-xs text-muted-foreground">{row.original.email}</span>
          </div>
        ),
      },
      {
        accessorKey: 'roleTitle',
        header: 'Designated Role',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-foreground">{row.original.roleTitle}</span>
            <span className="text-[11px] text-muted-foreground">{row.original.department}</span>
          </div>
        ),
      },
      {
        accessorKey: 'joiningDate',
        header: 'Target Joining',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium">
            {new Date(row.original.joiningDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </span>
        ),
      },
      {
        accessorKey: 'stage',
        header: 'Onboarding Stage',
        cell: ({ row }) => <StatusBadge status={row.original.stage || 'INVITE_SENT'} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1"
                onClick={() => setVerifyingCandidate(c)}
              >
                <FileCheck className="h-3 w-3" />
                Docs
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1"
                onClick={() => setOfferCandidate(c)}
              >
                <FileText className="h-3 w-3" />
                Offer
              </Button>
              {c.stage === 'OFFER_SIGNED' && (
                <Button
                  size="sm"
                  className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 font-semibold"
                  onClick={() => handleConvertToEmployee(c)}
                  disabled={createEmployeeMutation.isPending}
                >
                  <Sparkles className="h-3 w-3" />
                  Convert to Employee
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [],
  );

  return (
    <PageShell
      title="Candidate Onboarding Console"
      description="Track new hire verification pipelines, collect KYC documents, sign employment offer letters, and convert candidates into active employees."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Onboarding' },
      ]}
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <UserCheck className="h-4 w-4 text-primary" /> Active New Hires
          </span>
          <span className="text-2xl font-bold font-mono text-foreground">
            {displayCandidates.length} candidates
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Clock className="h-4 w-4 text-amber-500" /> Docs Pending Review
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600">
            {displayCandidates.filter((c) => c.stage === 'DOCS_UPLOADED').length} pending
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Ready to Convert
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">
            {displayCandidates.filter((c) => c.stage === 'OFFER_SIGNED').length} candidates
          </span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Sparkles className="h-4 w-4 text-purple-500" /> Converted Staff
          </span>
          <span className="text-2xl font-bold font-mono text-purple-600">
            {displayCandidates.filter((c) => c.stage === 'CONVERTED').length} active
          </span>
        </div>
      </div>

      <DynamicModularTable
        columns={columns}
        data={displayCandidates}
        emptyMessage="No candidates currently in onboarding pipeline"
      />

      {/* Docs Verification Modal */}
      <VerifyDocsModal
        candidate={verifyingCandidate}
        open={!!verifyingCandidate}
        onOpenChange={(open) => !open && setVerifyingCandidate(null)}
        onVerifyComplete={handleVerifyComplete}
      />

      {/* Offer Letter & E-Sign Modal */}
      <OfferLetterModal
        candidate={offerCandidate}
        open={!!offerCandidate}
        onOpenChange={(open) => !open && setOfferCandidate(null)}
        onSignComplete={handleSignComplete}
      />
    </PageShell>
  );
}
