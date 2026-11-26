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
import { OffboardingExitItem } from '@/types/modules.types';
import { ShieldCheck, Laptop, CreditCard, User, Building, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface ExitClearanceModalProps {
  exit: OffboardingExitItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateClearance: (
    exitId: string,
    clearances: { it: boolean; finance: boolean; manager: boolean; hr: boolean },
  ) => void;
}

export function ExitClearanceModal({
  exit,
  open,
  onOpenChange,
  onUpdateClearance,
}: ExitClearanceModalProps) {
  const [it, setIt] = React.useState(false);
  const [finance, setFinance] = React.useState(false);
  const [manager, setManager] = React.useState(false);
  const [hr, setHr] = React.useState(false);

  React.useEffect(() => {
    if (exit) {
      setIt(exit.itClearance);
      setFinance(exit.financeClearance);
      setManager(exit.managerClearance);
      setHr(exit.hrClearance);
    }
  }, [exit]);

  if (!exit) return null;

  const handleSave = () => {
    onUpdateClearance(exit.id, { it, finance, manager, hr });
    toast.success(`Department clearances updated for ${exit.employeeName}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            4-Department Exit Clearance Checklist
          </DialogTitle>
          <DialogDescription>
            Staff: <strong>{exit.employeeName}</strong> ({exit.employeeCode}) • Last Day: {exit.lastWorkingDay}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-3 text-xs">
          {/* IT */}
          <div className="p-3 rounded-lg border bg-card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Laptop className="h-4 w-4 text-blue-500" />
              <div>
                <span className="font-semibold text-foreground block">1. IT & Infrastructure</span>
                <span className="text-muted-foreground">Laptop returned, VPN revoked, GSuite/Slack disabled</span>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={it}
                onChange={(e) => setIt(e.target.checked)}
                className="rounded border-muted h-4 w-4 text-primary"
              />
              Cleared
            </label>
          </div>

          {/* Finance */}
          <div className="p-3 rounded-lg border bg-card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="h-4 w-4 text-emerald-500" />
              <div>
                <span className="font-semibold text-foreground block">2. Finance & Accounts (F&F)</span>
                <span className="text-muted-foreground">Advances cleared, expense claims reimbursed, Full & Final settled</span>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={finance}
                onChange={(e) => setFinance(e.target.checked)}
                className="rounded border-muted h-4 w-4 text-primary"
              />
              Cleared
            </label>
          </div>

          {/* Manager */}
          <div className="p-3 rounded-lg border bg-card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-amber-500" />
              <div>
                <span className="font-semibold text-foreground block">3. Reporting Manager Handover</span>
                <span className="text-muted-foreground">Project documents handed over, git repos access transferred</span>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={manager}
                onChange={(e) => setManager(e.target.checked)}
                className="rounded border-muted h-4 w-4 text-primary"
              />
              Cleared
            </label>
          </div>

          {/* HR */}
          <div className="p-3 rounded-lg border bg-card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building className="h-4 w-4 text-purple-500" />
              <div>
                <span className="font-semibold text-foreground block">4. Human Resources Sign-off</span>
                <span className="text-muted-foreground">Exit interview conducted, relieving letter generated</span>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={hr}
                onChange={(e) => setHr(e.target.checked)}
                className="rounded border-muted h-4 w-4 text-primary"
              />
              Cleared
            </label>
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            Save Clearance State
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
