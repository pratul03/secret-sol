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
import { useCreateRegularization } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { Clock } from 'lucide-react';

interface ApplyRegularizationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function ApplyRegularizationModal({
  open,
  onOpenChange,
  onSuccess,
}: ApplyRegularizationModalProps) {
  const [date, setDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [checkInTime, setCheckInTime] = React.useState('09:30');
  const [checkOutTime, setCheckOutTime] = React.useState('18:30');
  const [reason, setReason] = React.useState('');

  const regularizeMutation = useCreateRegularization();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      toast.error('Please specify a valid reason for regularization');
      return;
    }

    try {
      const checkInIso = new Date(`${date}T${checkInTime}:00`).toISOString();
      const checkOutIso = new Date(`${date}T${checkOutTime}:00`).toISOString();

      await regularizeMutation.mutateAsync({
        attendanceDate: date,
        requestedCheckIn: checkInIso,
        requestedCheckOut: checkOutIso,
        reason,
      });

      toast.success('Regularization request submitted for manager review');
      onOpenChange(false);
      onSuccess?.();
      setReason('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit regularization');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Request Attendance Regularization
          </DialogTitle>
          <DialogDescription>
            Submit an adjustment for missed punch in/out or biometric scanner glitch.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="regDate">Date of Attendance *</Label>
            <CustomDateCalendar
              value={date}
              onChange={(d) => {
                if (d instanceof Date) {
                  const yyyy = d.getFullYear();
                  const mm = String(d.getMonth() + 1).padStart(2, '0');
                  const dd = String(d.getDate()).padStart(2, '0');
                  setDate(`${yyyy}-${mm}-${dd}`);
                }
              }}
              placeholder="Select date of attendance"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="regIn">Actual Check In *</Label>
              <Input
                id="regIn"
                type="time"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="regOut">Actual Check Out *</Label>
              <Input
                id="regOut"
                type="time"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="regReason">Reason for Regularization *</Label>
            <Input
              id="regReason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Biometric scanner offline, Client meeting onsite"
              required
            />
          </div>

          <DialogFooter className="pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={regularizeMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={regularizeMutation.isPending}>
              {regularizeMutation.isPending ? 'Submitting...' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
