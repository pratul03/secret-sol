import React, { Suspense } from 'react';
import DashboardLayoutClient from './dashboard-layout-client';
import { Skeleton } from '@/components/ui/skeleton';

function DashboardLayoutLoading() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto w-full">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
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
