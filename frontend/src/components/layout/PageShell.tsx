'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { BreadcrumbItem } from '@/stores/ui.store';

interface PageShellProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  filters?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function PageShell({
  title,
  description,
  breadcrumbs,
  actions,
  filters,
  children,
  className,
}: PageShellProps) {
  return (
    <div className={cn('w-full min-w-0 px-4 sm:px-6 lg:px-10 py-6 space-y-5 max-w-[1860px]', className)}>
      {/* Horizon Floating Title & Actions Header (transparent over ambient mesh) */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground truncate">
              {title}
            </h1>
            {description && (
              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                {description}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {actions}
            </div>
          )}
        </div>

        {filters && (
          <div className="pt-3">{filters}</div>
        )}
      </div>

      {/* Main Page Content Body */}
      <main className="flex-1 flex flex-col gap-4 w-full min-w-0">{children}</main>
    </div>
  );
}
