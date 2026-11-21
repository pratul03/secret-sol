import React, { Suspense } from 'react';
import DashboardLayoutClient from './dashboard-layout-client';
import { Skeleton } from '@/components/ui/skeleton';

function DashboardLayoutLoading() {
  return (
    <div className="flex flex-col gap-2 p-2 w-full">
      <div className="flex flex-col gap-1 bg-card/60 rounded-lg p-2.5 border border-border/60">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-3.5 w-72" />
      </div>
      <Skeleton className="h-[500px] w-full rounded-lg" />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayoutClient>
      <Suspense fallback={<DashboardLayoutLoading />}>
        {children}
      </Suspense>
    </DashboardLayoutClient>
  );
}
