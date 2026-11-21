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
    <div className={cn('flex flex-col gap-2 p-2 w-full min-w-0', className)}>
      {/* Top Header Section */}
      <div className="flex flex-col gap-1.5 bg-card/60 rounded-lg p-2.5 border border-border/60 shadow-2xs">
        {/* Breadcrumb Trail */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-muted-foreground">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={crumb.label}>
                  {idx > 0 && <ChevronRight className="h-2.5 w-2.5 opacity-40 shrink-0" />}
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="hover:text-foreground transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={cn(isLast && 'font-medium text-foreground')}>
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}

        {/* Title & Action Buttons Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
              {title}
            </h1>
            {description && (
              <p className="text-xs text-muted-foreground truncate">{description}</p>
            )}
          </div>

          {actions && (
            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
              {actions}
            </div>
          )}
        </div>

        {/* Secondary Filter Bar Slot */}
        {filters && (
          <div className="pt-1.5 border-t border-border/50 mt-1">{filters}</div>
        )}
      </div>

      {/* Main Page Content Body */}
      <main className="flex-1 w-full min-w-0">{children}</main>
    </div>
  );
}
