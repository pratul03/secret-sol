'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Download,
  Calendar,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function AttendanceAnalyticsTab() {
  const [period, setPeriod] = React.useState<'month' | 'quarter' | 'year'>('month');

  const handleExport = () => {
    toast.success('Attendance reconciliation report generated & ready for download');
  };

  const departmentsData = [
    { name: 'Engineering & Product', staff: 24, rate: '97.8%', avgHours: '8.7 hrs', late: 3 },
    { name: 'Sales & BD', staff: 16, rate: '95.2%', avgHours: '8.4 hrs', late: 8 },
    { name: 'Finance & Accounts', staff: 8, rate: '98.5%', avgHours: '8.6 hrs', late: 1 },
    { name: 'Operations & Logistics', staff: 14, rate: '96.1%', avgHours: '8.8 hrs', late: 5 },
    { name: 'Human Resources', staff: 5, rate: '99.0%', avgHours: '8.5 hrs', late: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">Attendance Trends & Reconciliation</h3>
          <p className="text-xs text-muted-foreground">
            Aggregate enterprise attendance performance, shift compliance, and hour analytics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border bg-muted p-0.5 text-xs">
            <button
              onClick={() => setPeriod('month')}
              className={`px-3 py-1 rounded-md font-medium transition ${period === 'month' ? 'bg-background shadow-xs text-foreground' : 'text-muted-foreground'}`}
            >
              This Month
            </button>
            <button
              onClick={() => setPeriod('quarter')}
              className={`px-3 py-1 rounded-md font-medium transition ${period === 'quarter' ? 'bg-background shadow-xs text-foreground' : 'text-muted-foreground'}`}
            >
              This Quarter
            </button>
            <button
              onClick={() => setPeriod('year')}
              className={`px-3 py-1 rounded-md font-medium transition ${period === 'year' ? 'bg-background shadow-xs text-foreground' : 'text-muted-foreground'}`}
            >
              FY 2026
            </button>
          </div>

          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 space-y-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-500" /> Overall Attendance
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-emerald-600">96.8%</span>
              <span className="text-xs text-emerald-600 font-medium">+1.2%</span>
            </div>
            <p className="text-[11px] text-muted-foreground">vs. previous period</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" /> Average Daily Hours
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-foreground">8.6 hrs</span>
              <span className="text-xs text-muted-foreground">Target: 8.5h</span>
            </div>
            <p className="text-[11px] text-muted-foreground">Exceeding standard quota</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-blue-500" /> On-Time Arrival Rate
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-blue-600">94.2%</span>
              <span className="text-xs text-muted-foreground">Grace: 15m</span>
            </div>
            <p className="text-[11px] text-muted-foreground">17 late marks recorded</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-purple-500" /> Overtime Hours
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-purple-600">42.5 hrs</span>
              <span className="text-xs text-muted-foreground">Approved</span>
            </div>
            <p className="text-[11px] text-muted-foreground">Across 9 employees</p>
          </CardContent>
        </Card>
      </div>

      {/* Department Breakdown Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                Departmental Attendance Performance
              </CardTitle>
              <CardDescription>Comparative shift compliance across company business units</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="divide-y rounded-lg border bg-card text-sm">
            <div className="p-3 bg-muted/40 grid grid-cols-5 text-xs font-semibold text-muted-foreground">
              <span className="col-span-2">Department</span>
              <span>Headcount</span>
              <span>Attendance Rate</span>
              <span>Avg Daily Work</span>
            </div>
            {departmentsData.map((dept) => (
              <div key={dept.name} className="p-3.5 grid grid-cols-5 items-center">
                <div className="col-span-2">
                  <span className="font-semibold text-foreground block">{dept.name}</span>
                  <span className="text-[11px] text-muted-foreground">{dept.late} late marks</span>
                </div>
                <span className="text-xs text-muted-foreground">{dept.staff} staff</span>
                <span className="font-mono text-xs font-semibold text-emerald-600">{dept.rate}</span>
                <span className="font-mono text-xs font-medium">{dept.avgHours}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
