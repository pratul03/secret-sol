'use client';

import * as React from 'react';
import { Settings, Building2, ShieldCheck, KeyRound, Globe2 } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCompany, useBranches } from '@/queries/company.queries';

export default function SettingsPage() {
  const { data: company } = useCompany();
  const { data: branches } = useBranches();

  return (
    <PageShell
      title="System Settings"
      description="Configure organization details, branch locations, and system preferences."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Settings' },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              <CardTitle className="text-base font-semibold">Company Profile</CardTitle>
            </div>
            <CardDescription>Primary legal entity details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Legal Name</label>
              <Input readOnly value={company?.name || 'Acme Technologies Pvt Ltd'} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Default Currency</label>
                <Input readOnly value={company?.currency || 'INR'} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Timezone</label>
                <Input readOnly value={company?.timezone || 'Asia/Kolkata'} className="mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-base font-semibold">Flagship License Standing</CardTitle>
            </div>
            <CardDescription>Active enterprise feature suite</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800">
              <span className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
                All Enterprise Modules Unlocked
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-600 text-white">
                Active
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Core, HRMS (Employees, Attendance, Leave, Payroll), CRM (Leads, Deals, Contracts),
              Operations (Sales, Inventory, Purchase, Manufacturing, Logistics, Projects),
              Finance (Accounting, Tax Reports), Analytics, and Ask AI.
            </p>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
