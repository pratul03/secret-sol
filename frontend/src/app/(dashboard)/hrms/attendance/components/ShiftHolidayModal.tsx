'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomDateCalendar } from '@/components/custom';
import { useShifts, useCreateWorkShift, useHolidays, useCreateHoliday } from '@/queries/hrms.queries';
import { Clock, Calendar, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ShiftHolidayModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShiftHolidayModal({ open, onOpenChange }: ShiftHolidayModalProps) {
  const { data: shifts, isLoading: loadingShifts, refetch: refetchShifts } = useShifts();
  const { data: holidays, isLoading: loadingHolidays, refetch: refetchHolidays } = useHolidays({
    year: new Date().getFullYear(),
  });

  const createShiftMutation = useCreateWorkShift();
  const createHolidayMutation = useCreateHoliday();

  // Shift Form
  const [shiftName, setShiftName] = React.useState('');
  const [startTime, setStartTime] = React.useState('09:00');
  const [endTime, setEndTime] = React.useState('18:00');
  const [graceMinutes, setGraceMinutes] = React.useState(15);

  // Holiday Form
  const [holidayName, setHolidayName] = React.useState('');
  const [holidayDate, setHolidayDate] = React.useState('');
  const [isOptional, setIsOptional] = React.useState(false);

  const handleCreateShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftName) return;
    try {
      await createShiftMutation.mutateAsync({
        name: shiftName,
        startTime,
        endTime,
        graceMinutes: Number(graceMinutes),
      });
      toast.success('Work shift created successfully');
      setShiftName('');
      refetchShifts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create shift');
    }
  };

  const handleCreateHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayName || !holidayDate) return;
    try {
      const year = new Date(holidayDate).getFullYear();
      await createHolidayMutation.mutateAsync({
        name: holidayName,
        date: holidayDate,
        year,
        isOptional,
      });
      toast.success('Holiday added to organization calendar');
      setHolidayName('');
      setHolidayDate('');
      setIsOptional(false);
      refetchHolidays();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add holiday');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Shifts & Holidays Configuration
          </DialogTitle>
          <DialogDescription>
            Configure official work timings, grace minutes, and company holiday calendars.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="shifts" className="w-full mt-2">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="shifts" className="gap-2">
              <Clock className="h-4 w-4" /> Work Shifts ({shifts?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="holidays" className="gap-2">
              <Calendar className="h-4 w-4" /> Company Holidays ({holidays?.length || 0})
            </TabsTrigger>
          </TabsList>

          {/* Shifts Tab */}
          <TabsContent value="shifts" className="space-y-4 pt-4">
            <form onSubmit={handleCreateShift} className="p-3 bg-muted/40 rounded-lg border space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Define New Work Shift
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 space-y-1">
                  <Label htmlFor="shiftName" className="text-xs">Shift Title *</Label>
                  <Input
                    id="shiftName"
                    value={shiftName}
                    onChange={(e) => setShiftName(e.target.value)}
                    placeholder="e.g. Morning Shift"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sTime" className="text-xs">Start Time</Label>
                  <Input
                    id="sTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="eTime" className="text-xs">End Time</Label>
                  <Input
                    id="eTime"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <Label htmlFor="grace" className="text-xs text-muted-foreground">Grace Minutes:</Label>
                  <Input
                    id="grace"
                    type="number"
                    value={graceMinutes}
                    onChange={(e) => setGraceMinutes(Number(e.target.value))}
                    className="w-16 h-8 text-xs"
                  />
                </div>
                <Button size="sm" type="submit" disabled={createShiftMutation.isPending} className="gap-1.5">
                  {createShiftMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Save Shift
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground block">Active Work Shifts</span>
              {loadingShifts ? (
                <p className="text-xs text-muted-foreground text-center py-4">Loading shifts...</p>
              ) : shifts?.length ? (
                <div className="divide-y rounded-lg border bg-card">
                  {shifts.map((s) => (
                    <div key={s.id} className="p-3 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold">{s.name}</span>
                        <p className="text-xs font-mono text-muted-foreground">
                          {s.startTime} – {s.endTime} (Grace: {s.graceMinutes}m)
                        </p>
                      </div>
                      <span className="text-xs font-medium px-2 py-0.5 rounded bg-muted">
                        {s.isDefault ? 'Default' : 'Custom'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">No custom shifts defined yet.</p>
              )}
            </div>
          </TabsContent>

          {/* Holidays Tab */}
          <TabsContent value="holidays" className="space-y-4 pt-4">
            <form onSubmit={handleCreateHoliday} className="p-3 bg-muted/40 rounded-lg border space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Add Company Holiday
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 space-y-1">
                  <Label htmlFor="holName" className="text-xs">Holiday Title *</Label>
                  <Input
                    id="holName"
                    value={holidayName}
                    onChange={(e) => setHolidayName(e.target.value)}
                    placeholder="e.g. Republic Day"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="holDate" className="text-xs">Date *</Label>
                  <CustomDateCalendar
                    value={holidayDate}
                    onChange={(d) => {
                      if (d instanceof Date) {
                        const yyyy = d.getFullYear();
                        const mm = String(d.getMonth() + 1).padStart(2, '0');
                        const dd = String(d.getDate()).padStart(2, '0');
                        setHolidayDate(`${yyyy}-${mm}-${dd}`);
                      } else {
                        setHolidayDate('');
                      }
                    }}
                    placeholder="Select holiday date"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isOptional}
                    onChange={(e) => setIsOptional(e.target.checked)}
                    className="rounded border-muted"
                  />
                  Optional / Restricted Holiday
                </label>
                <Button size="sm" type="submit" disabled={createHolidayMutation.isPending} className="gap-1.5">
                  {createHolidayMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Add Holiday
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground block">
                Scheduled Holidays ({new Date().getFullYear()})
              </span>
              {loadingHolidays ? (
                <p className="text-xs text-muted-foreground text-center py-4">Loading holidays...</p>
              ) : holidays?.length ? (
                <div className="divide-y rounded-lg border bg-card">
                  {holidays.map((h) => (
                    <div key={h.id} className="p-3 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="font-semibold">{h.name}</span>
                        {h.isOptional && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                            Optional
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs font-medium">
                        {new Date(h.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">No holidays listed for this year.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
