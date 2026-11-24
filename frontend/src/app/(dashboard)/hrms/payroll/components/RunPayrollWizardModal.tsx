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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreatePayrollRun } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { CreditCard, Play, CheckCircle2 } from 'lucide-react';

interface RunPayrollWizardModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function RunPayrollWizardModal({
  open,
  onOpenChange,
  onSuccess,
}: RunPayrollWizardModalProps) {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [month, setMonth] = React.useState(String(currentMonth));
  const [year, setYear] = React.useState(String(currentYear));
  const [notes, setNotes] = React.useState('');

  const createMutation = useCreatePayrollRun();

  const handleCreateRun = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        month: Number(month),
        year: Number(year),
        notes: notes || `Monthly Payroll Run for ${MONTHS[Number(month) - 1]} ${year}`,
      });
      toast.success(`Payroll run initialized for ${MONTHS[Number(month) - 1]} ${year}`);
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to initiate payroll run');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Run Monthly Payroll Wizard
          </DialogTitle>
          <DialogDescription>
            Compute statutory deductions, attendance loss-of-pay, and generate salary slips.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreateRun} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="payMonth">Disbursement Month *</Label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger id="payMonth">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m, idx) => (
                    <SelectItem key={m} value={String(idx + 1)}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="payYear">Year *</Label>
              <Input
                id="payYear"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Pre-Calculation Summary Preview */}
          <div className="p-4 rounded-xl border bg-muted/40 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Active Staff Roster</span>
              <span className="font-semibold text-foreground">18 Active Employees</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Attendance Sync</span>
              <span className="text-emerald-600 font-medium">Reconciled • 0 LOP Days</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Statutory Rules</span>
              <span className="font-mono">PF (12%) + ESI (0.75%) + PT</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t font-semibold">
              <span>Estimated Net Outflow</span>
              <span className="font-mono text-sm text-primary">₹14,28,500</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="payNotes">Internal Reference / Notes</Label>
            <Input
              id="payNotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Regular monthly payroll run with quarterly performance adjustments"
            />
          </div>

          <DialogFooter className="pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending} className="gap-2">
              <Play className="h-4 w-4 fill-current" />
              {createMutation.isPending ? 'Initiating...' : 'Initialize Payroll Run'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
