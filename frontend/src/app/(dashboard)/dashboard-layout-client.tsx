'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useUiStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { getActiveHorizonModule } from '@/lib/horizon-nav';
import { cn } from '@/lib/utils';

export default function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { sidebarCollapsed, subnavCollapsed, mobileSidebarOpen, setMobileSidebarOpen } =
    useUiStore();
  const { hasFeature } = useAuthStore();

  const activeModule = React.useMemo(
    () => getActiveHorizonModule(pathname),
    [pathname],
  );
  const hasSubnav = React.useMemo(() => {
    const pages = (activeModule.pages ?? []).filter(
      (p) => !p.featureCode || hasFeature(p.featureCode),
    );
    return pages.length > 1 && !subnavCollapsed;
  }, [activeModule, hasFeature, subnavCollapsed]);

  const desktopPaddingClass = React.useMemo(() => {
    if (hasSubnav) {
      return sidebarCollapsed ? 'md:pl-[88px] lg:pl-[312px]' : 'md:pl-[248px] lg:pl-[472px]';
    }
    return sidebarCollapsed ? 'md:pl-[88px]' : 'md:pl-[248px]';
  }, [sidebarCollapsed, hasSubnav]);

  return (
    <div className="relative min-h-screen">
      {/* Desktop Persistent Two-Level Horizon Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer Sidebar */}
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent side="left" className="p-0 w-64 border-r border-border">
          <Sidebar />
        </SheetContent>
      </Sheet>

      {/* Main Content Area floating over Horizon mesh */}
      <div
        className={cn(
          'flex flex-col min-h-screen transition-all duration-300 ease-in-out',
          desktopPaddingClass,
        )}
      >
        <Navbar />
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
