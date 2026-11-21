'use client';

import * as React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useUiStore } from '@/stores/ui.store';
import { cn } from '@/lib/utils';

export default function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarCollapsed, mobileSidebarOpen, setMobileSidebarOpen } = useUiStore();

  return (
    <div className="relative min-h-screen bg-background">
      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer Sidebar */}
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent side="left" className="p-0 w-64 border-r border-border">
          <Sidebar />
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div
        className={cn(
          'flex flex-col min-h-screen transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'md:pl-16' : 'md:pl-64'
        )}
      >
        <Navbar />
        <div className="flex-1 bg-muted/40 dark:bg-neutral-950/40">{children}</div>
      </div>
    </div>
  );
}
