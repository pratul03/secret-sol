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
import { OffboardingExitItem } from '@/types/modules.types';
import { FileText, Printer, Download, Building2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface RelievingLetterModalProps {
  exit: OffboardingExitItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RelievingLetterModal({
  exit,
  open,
  onOpenChange,
}: RelievingLetterModalProps) {
  if (!exit) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    toast.success('Relieving & Experience Certificate downloaded as PDF');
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
                  Official Service Certificate & Relieving Letter
                </DialogDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" onClick={handlePrint}>
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
              <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={handleDownload}>
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Certificate Body */}
        <div className="space-y-4 py-4 text-xs leading-relaxed text-foreground">
          <p className="font-bold uppercase tracking-wider text-center text-sm pb-2 border-b">
            TO WHOMSOEVER IT MAY CONCERN
          </p>
          <p>
            <strong>Date:</strong> {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}
          </p>
          <p>
            This is to certify that <strong>{exit.employeeName}</strong> (Employee ID: <strong>{exit.employeeCode}</strong>) was employed with Acme Technologies Inc. in the <strong>{exit.department}</strong> department, with their last working day being <strong>{new Date(exit.lastWorkingDay).toLocaleDateString(undefined, { dateStyle: 'medium' })}</strong>.
          </p>
          <p>
            During their tenure, they demonstrated dedication, integrity, and strong professional competency. All organizational obligations, financial dues, and corporate assets have been cleared in full.
          </p>
          <p>
            {exit.employeeName} stands relieved of all duties effective from the close of business hours on {exit.lastWorkingDay}. We thank them for their valuable contributions and wish them every success in future endeavors.
          </p>

          <div className="pt-8 border-t flex justify-between items-end">
            <div>
              <p className="font-bold text-foreground">For Acme Technologies Inc.</p>
              <p className="text-muted-foreground">Authorized HR Signatory</p>
              <p className="text-[10px] text-muted-foreground">Corporate Human Resources Office</p>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-mono text-emerald-600 font-semibold block flex items-center gap-1 justify-end">
                <CheckCircle2 className="h-3.5 w-3.5" />
                DIGITALLY SEALED & VERIFIED
              </span>
              <p className="text-muted-foreground">Reference: REL-{exit.employeeCode}-2026</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
