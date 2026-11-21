'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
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
    <div className="w-full min-w-0 p-3.5 sm:p-5 lg:p-6">
      {/* Master Background Card */}
      <div
        className={cn(
          'flex flex-col gap-5 bg-card rounded-2xl border border-border/80 p-4 sm:p-6 shadow-xs min-w-0',
          className
        )}
      >
        {/* Top Header Section */}
        <div className="flex flex-col gap-2.5 pb-4 border-b border-border/60">
          {/* Breadcrumb Trail */}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb.label}>
                    {idx > 0 && <ChevronRight className="h-3 w-3 opacity-40 shrink-0" />}
                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className="hover:text-foreground transition-colors font-medium"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className={cn(isLast && 'font-semibold text-foreground')}>
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          {/* Title & Action Buttons Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5 min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                {title}
              </h1>
              {description && (
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{description}</p>
              )}
            </div>

            {actions && (
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                {actions}
              </div>
            )}
          </div>

          {/* Secondary Filter Bar Slot */}
          {filters && (
            <div className="pt-2 border-t border-border/50 mt-1">{filters}</div>
          )}
        </div>

        {/* Main Page Content Body */}
        <main className="flex-1 flex flex-col gap-4 w-full min-w-0">{children}</main>
      </div>
    </div>
  );
}
