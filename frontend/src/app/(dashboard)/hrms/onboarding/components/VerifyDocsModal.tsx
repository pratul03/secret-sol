'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { OnboardingCandidateItem } from '@/types/modules.types';
import { FileCheck, CheckCircle2, XCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface VerifyDocsModalProps {
  candidate: OnboardingCandidateItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerifyComplete: (candidateId: string) => void;
}

const DEFAULT_DOCS = [
  { name: 'Government ID (Aadhaar / Passport)', status: 'VERIFIED' },
  { name: 'PAN Card Copy', status: 'VERIFIED' },
  { name: 'Highest Degree Educational Certificate', status: 'VERIFIED' },
  { name: 'Previous Employer Relieving Letter', status: 'VERIFIED' },
];

export function VerifyDocsModal({
  candidate,
  open,
  onOpenChange,
  onVerifyComplete,
}: VerifyDocsModalProps) {
  if (!candidate) return null;

  const docs = candidate.documents && candidate.documents.length > 0 ? candidate.documents : DEFAULT_DOCS;

  const handleApproveAll = () => {
    onVerifyComplete(candidate.id);
    toast.success(`All documents verified for ${candidate.fullName}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-primary" />
            Verify Candidate Onboarding Documents
          </DialogTitle>
          <DialogDescription>
            Candidate: <strong>{candidate.fullName}</strong> • {candidate.roleTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-3">
          <p className="text-xs text-muted-foreground">
            Audit submitted KYC, educational certificates, and employment credentials prior to final conversion.
          </p>

          <div className="divide-y rounded-xl border bg-card text-xs">
            {docs.map((doc, idx) => (
              <div key={idx} className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-foreground">{doc.name}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </span>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handleApproveAll} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Mark Verified
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
