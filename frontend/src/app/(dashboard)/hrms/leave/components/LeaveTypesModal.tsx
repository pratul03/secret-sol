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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLeaveTypes, useCreateLeaveType } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { Settings2, Plus, Loader2 } from 'lucide-react';

interface LeaveTypesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeaveTypesModal({ open, onOpenChange }: LeaveTypesModalProps) {
  const { data: leaveTypes, isLoading, refetch } = useLeaveTypes();
  const createMutation = useCreateLeaveType();

  const [name, setName] = React.useState('');
  const [code, setCode] = React.useState('');
  const [daysPerYear, setDaysPerYear] = React.useState(12);
  const [isCarryForward, setIsCarryForward] = React.useState(false);
  const [maxCarryForwardDays, setMaxCarryForwardDays] = React.useState(5);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) return;
    try {
      await createMutation.mutateAsync({
        name,
        code: code.toUpperCase(),
        daysPerYear: Number(daysPerYear),
        isCarryForward,
        maxCarryForwardDays: isCarryForward ? Number(maxCarryForwardDays) : 0,
      });
      toast.success('Leave policy type created');
      setName('');
      setCode('');
      setIsCarryForward(false);
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create leave type');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-primary" />
            Company Leave Policy Types
          </DialogTitle>
          <DialogDescription>
            Configure leave entitlements, annual allocations, and rollover policies.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreate} className="p-3 bg-muted/40 rounded-lg border space-y-3 mt-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
            Add New Leave Category
          </span>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ltName" className="text-xs">Category Title *</Label>
              <Input
                id="ltName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Privilege Leave"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ltCode" className="text-xs">Code *</Label>
              <Input
                id="ltCode"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="PL"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ltDays" className="text-xs">Days / Year *</Label>
              <Input
                id="ltDays"
                type="number"
                value={daysPerYear}
                onChange={(e) => setDaysPerYear(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={isCarryForward}
                onChange={(e) => setIsCarryForward(e.target.checked)}
                className="rounded border-muted"
              />
              Allow Carry-Forward to Next Year (Max: {maxCarryForwardDays}d)
            </label>
            <Button size="sm" type="submit" disabled={createMutation.isPending} className="gap-1.5">
              {createMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Create Leave Type
            </Button>
          </div>
        </form>

        <div className="space-y-2 mt-4">
          <span className="text-xs font-medium text-muted-foreground block">
            Configured Leave Policies ({leaveTypes?.length || 0})
          </span>
          {isLoading ? (
            <p className="text-xs text-muted-foreground text-center py-4">Loading leave policies...</p>
          ) : leaveTypes?.length ? (
            <div className="divide-y rounded-lg border bg-card">
              {leaveTypes.map((type) => (
                <div key={type.id} className="p-3.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-foreground">{type.name}</span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted ml-2">
                      {type.code}
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {type.isCarryForward ? `Carry-forward enabled (Max ${type.maxCarryForwardDays || 0} days)` : 'Lapses at year end'}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-primary">
                    {type.daysPerYear} Days/Yr
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-4">No leave types configured.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
