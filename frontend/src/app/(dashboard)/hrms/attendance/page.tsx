'use client';

import * as React from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Clock, Users, BarChart3, Settings2, PlusCircle } from 'lucide-react';
import { MyAttendanceTab } from './components/MyAttendanceTab';
import { OrgAttendanceTab } from './components/OrgAttendanceTab';
import { AttendanceAnalyticsTab } from './components/AttendanceAnalyticsTab';
import { ApplyRegularizationModal } from './components/ApplyRegularizationModal';
import { ShiftHolidayModal } from './components/ShiftHolidayModal';

export default function AttendancePage() {
  const [activeTab, setActiveTab] = React.useState('my-attendance');
  const [isRegModalOpen, setIsRegModalOpen] = React.useState(false);
  const [isShiftModalOpen, setIsShiftModalOpen] = React.useState(false);

  return (
    <PageShell
      title="Attendance & Shifts"
      description="Track live biometric check-ins, approve attendance regularizations, and monitor workforce shift compliance."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Attendance' },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setIsShiftModalOpen(true)}
          >
            <Settings2 className="h-4 w-4" />
            Shifts & Holidays
          </Button>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => setIsRegModalOpen(true)}
          >
            <PlusCircle className="h-4 w-4" />
            Request Regularization
          </Button>
        </div>
      }
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 max-w-md">
          <TabsTrigger value="my-attendance" className="gap-2">
            <Clock className="h-4 w-4" /> My Attendance
          </TabsTrigger>
          <TabsTrigger value="org-attendance" className="gap-2">
            <Users className="h-4 w-4" /> Org Attendance
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="h-4 w-4" /> Trends & Stats
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-attendance">
          <MyAttendanceTab onRequestRegularization={() => setIsRegModalOpen(true)} />
        </TabsContent>

        <TabsContent value="org-attendance">
          <OrgAttendanceTab />
        </TabsContent>

        <TabsContent value="analytics">
          <AttendanceAnalyticsTab />
        </TabsContent>
      </Tabs>

      {/* Regularization Modal */}
      <ApplyRegularizationModal
        open={isRegModalOpen}
        onOpenChange={setIsRegModalOpen}
      />

      {/* Shifts & Holidays Config Modal */}
      <ShiftHolidayModal
        open={isShiftModalOpen}
        onOpenChange={setIsShiftModalOpen}
      />
    </PageShell>
  );
}
