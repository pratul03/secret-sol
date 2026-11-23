'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar, Users, PartyPopper, CheckCircle } from 'lucide-react';
import { useHolidays, useLeaveRequests } from '@/queries/hrms.queries';

export function LeaveCalendarView() {
  const currentYear = new Date().getFullYear();
  const { data: holidays } = useHolidays({ year: currentYear });
  const { data: leaveRequests } = useLeaveRequests({ status: 'APPROVED' });

  const approvedLeaves = leaveRequests?.data || [];
  const holidayList = holidays || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Approved Leaves Calendar Feed */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Upcoming Team Leaves
                </CardTitle>
                <CardDescription>Colleagues on approved scheduled time off</CardDescription>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-muted">
                {approvedLeaves.length} scheduled
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {approvedLeaves.length > 0 ? (
              <div className="divide-y rounded-lg border bg-card text-sm">
                {approvedLeaves.map((leave) => {
                  const empName = leave.employee
                    ? `${leave.employee.firstName} ${leave.employee.lastName}`
                    : leave.employeeName || 'Staff Member';
                  const typeName =
                    typeof leave.leaveType === 'object'
                      ? (leave.leaveType as any)?.name
                      : leave.leaveType || 'Leave';

                  return (
                    <div key={leave.id} className="p-3.5 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-foreground block">{empName}</span>
                        <span className="text-xs text-muted-foreground">
                          {typeName} • {leave.reason || 'Personal'}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-xs font-semibold block text-primary">
                          {new Date(leave.startDate).toLocaleDateString()}
                          {leave.startDate !== leave.endDate && ` – ${new Date(leave.endDate).toLocaleDateString()}`}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{leave.totalDays || leave.days || 1} day(s)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground border rounded-lg border-dashed">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-emerald-500/60" />
                No approved leaves scheduled in the upcoming week.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Official Holidays Calendar */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <PartyPopper className="h-4 w-4 text-primary" />
                  Official Holidays ({currentYear})
                </CardTitle>
                <CardDescription>Company-wide non-working days & gazetted holidays</CardDescription>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-muted">
                {holidayList.length} holidays
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {holidayList.length > 0 ? (
              <div className="divide-y rounded-lg border bg-card text-sm">
                {holidayList.map((h) => (
                  <div key={h.id} className="p-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-primary shrink-0" />
                      <div>
                        <span className="font-semibold text-foreground block">{h.name}</span>
                        {h.isOptional && (
                          <span className="text-[10px] text-amber-600 font-medium">Restricted / Optional</span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {new Date(h.date).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground border rounded-lg border-dashed">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
                No official holidays scheduled for this year yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
