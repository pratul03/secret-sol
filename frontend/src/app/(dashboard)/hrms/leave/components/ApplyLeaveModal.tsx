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
import { CustomDateCalendar } from '@/components/custom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLeaveTypes, useCreateLeaveRequest } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { CalendarCheck } from 'lucide-react';

interface ApplyLeaveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function ApplyLeaveModal({ open, onOpenChange, onSuccess }: ApplyLeaveModalProps) {
  const { data: leaveTypes } = useLeaveTypes();
  const createMutation = useCreateLeaveRequest();

  const [leaveTypeId, setLeaveTypeId] = React.useState('');
  const [startDate, setStartDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = React.useState('');

  // Default first leave type if available
  React.useEffect(() => {
    if (leaveTypes?.length && !leaveTypeId) {
      setLeaveTypeId(leaveTypes[0].id);
    }
  }, [leaveTypes, leaveTypeId]);

  const daysCount = React.useMemo(() => {
    if (!startDate || !endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
    return diff > 0 ? diff : 1;
  }, [startDate, endDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveTypeId) {
      toast.error('Please select a leave category');
      return;
    }
    if (!reason) {
      toast.error('Please provide a reason for your leave');
      return;
    }

    try {
      await createMutation.mutateAsync({
        leaveTypeId,
        startDate,
        endDate,
        reason,
      });
      toast.success('Leave application submitted for approval');
      onOpenChange(false);
      onSuccess?.();
      setReason('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit leave request');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            Apply for Leave
          </DialogTitle>
          <DialogDescription>
            Submit a formal time-off application for manager and HR authorization.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="leaveType">Leave Type *</Label>
            <Select value={leaveTypeId} onValueChange={setLeaveTypeId}>
              <SelectTrigger id="leaveType">
                <SelectValue placeholder="Select leave category" />
              </SelectTrigger>
              <SelectContent>
                {leaveTypes?.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name} ({t.code}) – {t.daysPerYear} days/yr
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">From Date *</Label>
              <CustomDateCalendar
                value={startDate}
                onChange={(d) => {
                  if (d instanceof Date) {
                    const yyyy = d.getFullYear();
                    const mm = String(d.getMonth() + 1).padStart(2, '0');
                    const dd = String(d.getDate()).padStart(2, '0');
                    setStartDate(`${yyyy}-${mm}-${dd}`);
                  }
                }}
                placeholder="From date"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">To Date *</Label>
              <CustomDateCalendar
                value={endDate}
                onChange={(d) => {
                  if (d instanceof Date) {
                    const yyyy = d.getFullYear();
                    const mm = String(d.getMonth() + 1).padStart(2, '0');
                    const dd = String(d.getDate()).padStart(2, '0');
                    setEndDate(`${yyyy}-${mm}-${dd}`);
                  }
                }}
                placeholder="To date"
              />
            </div>
          </div>

          <div className="p-3 bg-muted/40 rounded-lg flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Estimated Duration:</span>
            <span className="font-semibold text-primary">{daysCount} {daysCount === 1 ? 'Working Day' : 'Working Days'}</span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reason">Reason / Remarks *</Label>
            <Input
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Attending family function, medical appointment"
              required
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
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Submitting...' : 'Submit Application'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
