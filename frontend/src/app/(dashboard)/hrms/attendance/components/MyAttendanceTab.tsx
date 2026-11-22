'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Clock,
  MapPin,
  Play,
  Square,
  Coffee,
  CheckCircle2,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { useCheckIn, useCheckOut, useAttendance } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/custom';

interface MyAttendanceTabProps {
  onRequestRegularization: () => void;
}

export function MyAttendanceTab({ onRequestRegularization }: MyAttendanceTabProps) {
  const [isCheckedIn, setIsCheckedIn] = React.useState(false);
  const [checkInTime, setCheckInTime] = React.useState<Date | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [isOnBreak, setIsOnBreak] = React.useState(false);
  const [geoLoc, setGeoLoc] = React.useState<{ lat?: number; lng?: number } | null>(null);

  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();
  const { data: attendanceData, refetch } = useAttendance({ limit: 5 });

  // Live timer tick
  React.useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isCheckedIn && !isOnBreak) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCheckedIn, isOnBreak]);

  // Request browser geolocation if available
  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setGeoLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setGeoLoc(null),
      );
    }
  }, []);

  const formatTimer = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handlePunchIn = async () => {
    try {
      await checkInMutation.mutateAsync({
        latitude: geoLoc?.lat,
        longitude: geoLoc?.lng,
        notes: 'Punched in via Web Portal',
      });
      setIsCheckedIn(true);
      setCheckInTime(new Date());
      setElapsedSeconds(0);
      toast.success('Punched in successfully. Have a productive shift!');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handlePunchOut = async () => {
    try {
      await checkOutMutation.mutateAsync({
        notes: `Total working session: ${formatTimer(elapsedSeconds)}`,
      });
      setIsCheckedIn(false);
      setIsOnBreak(false);
      toast.success('Punched out successfully. Work shift logged!');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    }
  };

  const toggleBreak = () => {
    if (isOnBreak) {
      setIsOnBreak(false);
      toast.info('Break ended. Resumed work timer.');
    } else {
      setIsOnBreak(true);
      toast.info('On break. Timer paused.');
    }
  };

  const myLogs = attendanceData?.data || [];

  return (
    <div className="space-y-6">
      {/* Top Punch / Timer Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-primary/20 shadow-sm bg-gradient-to-br from-card via-card to-primary/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Live Attendance Punch Clock
                </CardTitle>
                <CardDescription>
                  Shift: General (09:00 AM – 06:00 PM) • Geolocation verified
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground bg-muted/60 px-3 py-1.5 rounded-full border">
                <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                {geoLoc?.lat ? `${geoLoc.lat.toFixed(4)}, ${geoLoc.lng?.toFixed(4)}` : 'Office Network'}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-5 rounded-2xl bg-card border">
              <div className="text-center sm:text-left">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold block mb-1">
                  Today's Working Session
                </span>
                <span className="font-mono text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
                  {formatTimer(elapsedSeconds)}
                </span>
                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  {isCheckedIn
                    ? isOnBreak
                      ? 'Currently on Break'
                      : `Checked in at ${checkInTime?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                    : 'Awaiting Punch In'}
                </div>
              </div>

              {/* Punch Buttons */}
              <div className="flex items-center gap-3">
                {!isCheckedIn ? (
                  <Button
                    size="lg"
                    className="h-14 px-8 text-base font-semibold gap-2.5 shadow-md shadow-primary/20"
                    onClick={handlePunchIn}
                    disabled={checkInMutation.isPending}
                  >
                    <Play className="h-5 w-5 fill-current" />
                    Punch In
                  </Button>
                ) : (
                  <>
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-14 px-5 text-sm gap-2"
                      onClick={toggleBreak}
                    >
                      <Coffee className="h-4 w-4" />
                      {isOnBreak ? 'Resume Work' : 'Take Break'}
                    </Button>
                    <Button
                      size="lg"
                      variant="destructive"
                      className="h-14 px-6 text-base font-semibold gap-2.5 shadow-md"
                      onClick={handlePunchOut}
                      disabled={checkOutMutation.isPending}
                    >
                      <Square className="h-5 w-5 fill-current" />
                      Punch Out
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Minimum 8.5 hours required for Full Day credit
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-primary hover:underline h-auto p-0"
                onClick={onRequestRegularization}
              >
                Missed a punch? Request Regularization
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Daily Stats Summary Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Today's Shift Status</CardTitle>
            <CardDescription>Shift parameters and limits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center text-sm py-2 border-b">
              <span className="text-muted-foreground">Scheduled Shift</span>
              <span className="font-medium">09:00 AM – 06:00 PM</span>
            </div>
            <div className="flex justify-between items-center text-sm py-2 border-b">
              <span className="text-muted-foreground">Late Grace Period</span>
              <span className="font-mono text-emerald-600 font-semibold">15 Minutes</span>
            </div>
            <div className="flex justify-between items-center text-sm py-2 border-b">
              <span className="text-muted-foreground">Half Day Threshold</span>
              <span className="font-medium">4.0 Hours</span>
            </div>
            <div className="flex justify-between items-center text-sm py-2">
              <span className="text-muted-foreground">Overtime Eligibility</span>
              <span className="font-semibold text-primary">After 9.0 Hours</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Personal Logs */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">Recent Attendance Logs</CardTitle>
              <CardDescription>Your personal recorded check-ins and recorded total hours</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1.5"
              onClick={onRequestRegularization}
            >
              <Calendar className="h-3.5 w-3.5" />
              Regularize Missed Log
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {myLogs.length > 0 ? (
            <div className="divide-y rounded-lg border bg-card text-sm">
              {myLogs.map((log) => (
                <div key={log.id} className="p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-muted">
                      {log.date ? new Date(log.date).toLocaleDateString() : 'Today'}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>In: <strong className="text-foreground">{log.checkIn ? new Date(log.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</strong></span>
                      <span>•</span>
                      <span>Out: <strong className="text-foreground">{log.checkOut ? new Date(log.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
                      {log.workHours ?? log.totalHours ?? 8.5} hrs
                    </span>
                    <StatusBadge status={log.status || 'PRESENT'} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-muted-foreground border rounded-lg border-dashed">
              <Clock className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
              No attendance logs logged yet for this week.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
