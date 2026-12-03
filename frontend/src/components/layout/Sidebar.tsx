'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, ChevronRight, PanelLeftClose } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SolErpLogo } from '@/components/custom/SolErpLogo';
import { HORIZON_MODULES, getActiveHorizonModule } from '@/lib/horizon-nav';

const SECTIONS: Array<'Workspace' | 'Operations' | 'Enterprise' | 'System'> = [
  'Workspace',
  'Operations',
  'Enterprise',
  'System',
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, subnavCollapsed, toggleSubnav } = useUiStore();
  const { user, company, hasFeature } = useAuthStore();

  const activeModule = React.useMemo(
    () => getActiveHorizonModule(pathname),
    [pathname],
  );

  const visibleSubPages = React.useMemo(
    () =>
      (activeModule.pages ?? []).filter(
        (p) => !p.featureCode || hasFeature(p.featureCode),
      ),
    [activeModule, hasFeature],
  );

  const showSubnav = visibleSubPages.length > 1 && !subnavCollapsed;

  const getInitials = (first?: string, last?: string) =>
    `${(first || 'A')[0]}${(last || 'D')[0]}`.toUpperCase();

  // Group Level 2 sub-pages by section
  const subSections = React.useMemo(() => {
    const map = new Map<string, typeof visibleSubPages>();
    for (const p of visibleSubPages) {
      const key = p.section || 'Pages';
      const arr = map.get(key) ?? [];
      arr.push(p);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [visibleSubPages]);

  return (
    <TooltipProvider delayDuration={0}>
      {/* Level 1: Primary Floating Glassmorphic Module Rail */}
      <aside
        className={cn(
          'fixed inset-y-3 left-3 z-30 flex flex-col rounded-[28px] border border-white/80 dark:border-white/10 bg-white/55 dark:bg-[#201b24]/75 backdrop-blur-2xl shadow-[0_8px_30px_rgba(53,32,53,0.06)] transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'w-[68px]' : 'w-[228px]',
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            'flex h-[68px] items-center px-3.5',
            sidebarCollapsed ? 'justify-center relative' : 'justify-between',
          )}
        >
          {!sidebarCollapsed ? (
            <>
              <Link href="/dashboard" className="flex items-center gap-2 truncate">
                <SolErpLogo size="md" showWordmark />
              </Link>

              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-8 w-8 text-muted-foreground hover:text-foreground shrink-0 rounded-full"
                title="Collapse Sidebar (Ctrl+B)"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <div className="flex items-center justify-center w-full relative">
              <Link href="/dashboard" title="solERP Overview">
                <SolErpLogo
                  size="sm"
                  showWordmark={false}
                  className="hover:scale-105 transition-transform"
                />
              </Link>
              <Button
                variant="outline"
                size="icon"
                onClick={toggleSidebar}
                className="absolute -right-5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full border border-border bg-background shadow-md text-muted-foreground hover:text-foreground z-40"
                title="Expand Sidebar (Ctrl+B)"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>

        {/* Module Navigation */}
        <ScrollArea className="flex-1 py-2.5 px-2">
          <div className="space-y-3">
            {SECTIONS.map((sec) => {
              const mods = HORIZON_MODULES.filter(
                (m) => m.section === sec && (!m.featureCode || hasFeature(m.featureCode)),
              );
              if (mods.length === 0) return null;

              return (
                <div key={sec} className="space-y-0.5">
                  {!sidebarCollapsed && (
                    <p className="px-3 text-[10px] font-bold uppercase tracking-[1.1px] text-muted-foreground/80 mb-1 mt-2">
                      {sec}
                    </p>
                  )}

                  {mods.map((mod) => {
                    const Icon = mod.icon;
                    const isActive = activeModule.id === mod.id;

                    const linkContent = (
                      <Link
                        href={mod.href}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-all',
                          isActive
                            ? 'bg-card text-primary font-bold shadow-[inset_0_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(83,55,72,0.08)]'
                            : 'text-muted-foreground font-medium hover:bg-white/60 dark:hover:bg-white/5 hover:text-foreground',
                          sidebarCollapsed && 'justify-center px-0 h-10 w-10 mx-auto',
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            isActive ? 'text-[#f16633]' : 'text-muted-foreground',
                          )}
                        />
                        {!sidebarCollapsed && (
                          <span className="truncate">{mod.label}</span>
                        )}
                        {!sidebarCollapsed && mod.pages && mod.pages.length > 1 && (
                          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-secondary text-secondary-foreground">
                            {mod.pages.length}
                          </span>
                        )}
                      </Link>
                    );

                    if (sidebarCollapsed) {
                      return (
                        <Tooltip key={mod.id}>
                          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                          <TooltipContent side="right" className="text-xs">
                            {mod.label}
                          </TooltipContent>
                        </Tooltip>
                      );
                    }

                    return <div key={mod.id}>{linkContent}</div>;
                  })}
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* User Footer Profile */}
        <div className="border-t border-border/50 p-3">
          <div
            className={cn(
              'flex items-center gap-2.5 p-1 rounded-xl',
              sidebarCollapsed ? 'justify-center' : 'justify-between',
            )}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarImage src={user?.avatarUrl || ''} />
                <AvatarFallback className="bg-secondary text-secondary-foreground font-bold text-xs">
                  {getInitials(user?.firstName, user?.lastName)}
                </AvatarFallback>
              </Avatar>
              {!sidebarCollapsed && (
                <div className="flex flex-col truncate">
                  <span className="text-xs font-semibold truncate text-foreground">
                    {user ? `${user.firstName} ${user.lastName}` : 'Admin User'}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate">
                    {user?.email || 'admin@solerp.io'}
                  </span>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <Badge variant="secondary" className="text-[10px] uppercase font-bold shrink-0">
                {user?.role || 'Admin'}
              </Badge>
            )}
          </div>
        </div>
      </aside>

      {/* Level 2: Floating Module Sub-Navigation (#subnav) */}
      {showSubnav && (
        <nav
          aria-label="Module pages"
          className={cn(
            'fixed inset-y-3 z-20 hidden lg:flex flex-col w-[208px] rounded-[24px] border border-white/80 dark:border-white/10 bg-gradient-to-br from-[#fffaf6]/95 via-white/90 to-[#f8f7ff]/90 dark:from-[#28222c]/95 dark:via-[#241e28]/95 dark:to-[#201b24]/95 backdrop-blur-2xl shadow-[0_8px_26px_rgba(76,49,48,0.06)] p-3 transition-all duration-300',
            sidebarCollapsed ? 'left-[92px]' : 'left-[252px]',
          )}
        >
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-border/50">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-7 w-7 rounded-lg bg-secondary text-secondary-foreground grid place-items-center shrink-0">
                <activeModule.icon className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-bold tracking-tight truncate">
                {activeModule.label}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSubnav}
              className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground shrink-0"
              title="Hide page navigation"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="space-y-3">
              {subSections.map(([secLabel, pages]) => (
                <div key={secLabel} className="space-y-0.5">
                  <p className="px-2.5 text-[10px] font-bold uppercase tracking-[1px] text-muted-foreground/80 mb-1">
                    {secLabel}
                  </p>
                  {pages.map((p) => {
                    const SubIcon = p.icon;
                    const isSubActive =
                      pathname === p.href || pathname.startsWith(p.href + '/');
                    return (
                      <Link
                        key={p.href}
                        href={p.href}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs transition-all',
                          isSubActive
                            ? 'bg-card text-primary font-bold shadow-xs'
                            : 'text-muted-foreground font-medium hover:bg-white/60 dark:hover:bg-white/5 hover:text-foreground',
                        )}
                      >
                        <SubIcon
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            isSubActive ? 'text-[#f16633]' : 'text-muted-foreground',
                          )}
                        />
                        <span className="truncate">{p.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          </ScrollArea>
        </nav>
      )}
    </TooltipProvider>
  );
}
