'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { OnboardingCandidateItem } from '@/types/modules.types';
import { FileText, Printer, Download, CheckCircle2, Building2 } from 'lucide-react';
import { toast } from 'sonner';

interface OfferLetterModalProps {
  candidate: OnboardingCandidateItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignComplete?: (candidateId: string) => void;
}

export function OfferLetterModal({
  candidate,
  open,
  onOpenChange,
  onSignComplete,
}: OfferLetterModalProps) {
  if (!candidate) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDigitalSign = () => {
    onSignComplete?.(candidate.id);
    toast.success(`Offer letter e-signed and sealed for ${candidate.fullName}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto p-6">
        <DialogHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              <div>
                <DialogTitle className="text-lg font-bold">Acme Technologies Inc.</DialogTitle>
                <DialogDescription className="text-xs">
                  Official Employment Offer & Appointment Letter
                </DialogDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" onClick={handlePrint}>
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
              <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={handleDigitalSign}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Capture E-Sign
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Offer Letter Body */}
        <div className="space-y-4 py-4 text-xs leading-relaxed text-foreground">
          <p>
            <strong>Date:</strong> {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}
          </p>
          <p>
            <strong>To:</strong> {candidate.fullName} ({candidate.email})
          </p>
          <p>
            Dear {candidate.fullName},
          </p>
          <p>
            On behalf of Acme Technologies Inc., we are delighted to offer you the position of{' '}
            <strong>{candidate.roleTitle}</strong> in our <strong>{candidate.department}</strong> department, with an anticipated joining date of{' '}
            <strong>{new Date(candidate.joiningDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</strong>.
          </p>

          <div className="p-4 rounded-xl border bg-muted/40 space-y-2">
            <h4 className="font-bold uppercase tracking-wider text-muted-foreground text-[11px]">
              Employment Terms Summary
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-muted-foreground">Designation:</span>
                <p className="font-semibold">{candidate.roleTitle}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Department:</span>
                <p className="font-semibold">{candidate.department}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Joining Date:</span>
                <p className="font-semibold">{candidate.joiningDate}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Probation Period:</span>
                <p className="font-semibold">3 Months from Joining</p>
              </div>
            </div>
          </div>

          <p>
            This offer is contingent upon satisfactory completion of background verification and credential verification.
          </p>

          <div className="pt-6 border-t flex justify-between items-end">
            <div>
              <p className="font-bold text-foreground">For Acme Technologies Inc.</p>
              <p className="text-muted-foreground">Authorized HR Signatory</p>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-mono text-emerald-600 font-semibold block">
                DIGITALLY VERIFIED VIA BIZCORE ESIGN
              </span>
              <p className="text-muted-foreground">Candidate Acceptance</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
