'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Sparkles,
  Users,
  Clock,
  CalendarCheck,
  CreditCard,
  Target,
  BadgePercent,
  FileSignature,
  TrendingUp,
  Receipt,
  Boxes,
  ShoppingCart,
  Factory,
  Truck,
  Scale,
  Briefcase,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  Building2,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { FEATURE_CODES } from '@/stores/feature.store';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  featureCode?: number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUiStore();
  const { user, company, hasFeature, logout } = useAuthStore();
  const [isHovered, setIsHovered] = React.useState(false);

  // If user uncollapsed the sidebar, it stays open. If collapsed, hovering temporarily expands it.
  const isExpanded = !sidebarCollapsed || isHovered;

  const sections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Ask AI', href: '/ask', icon: Sparkles, featureCode: FEATURE_CODES.ASK_AI },
        { label: 'Analytics', href: '/analytics/overview', icon: BarChart3, featureCode: FEATURE_CODES.ANALYTICS },
      ],
    },
    {
      title: 'Human Resources',
      items: [
        { label: 'Employees', href: '/hrms/employees', icon: Users, featureCode: FEATURE_CODES.HR_EMPLOYEE },
        { label: 'Attendance', href: '/hrms/attendance', icon: Clock, featureCode: FEATURE_CODES.HR_ATTENDANCE },
        { label: 'Leave', href: '/hrms/leave', icon: CalendarCheck, featureCode: FEATURE_CODES.HR_LEAVE },
        { label: 'Payroll', href: '/hrms/payroll', icon: CreditCard, featureCode: FEATURE_CODES.HR_PAYROLL },
      ],
    },
    {
      title: 'Customer Relations',
      items: [
        { label: 'Leads', href: '/crm/leads', icon: Target, featureCode: FEATURE_CODES.CRM_LEADS },
        { label: 'Deals', href: '/crm/deals', icon: BadgePercent, featureCode: FEATURE_CODES.CRM_DEALS },
        { label: 'Contracts', href: '/crm/contracts', icon: FileSignature, featureCode: FEATURE_CODES.CRM_CONTRACTS },
      ],
    },
    {
      title: 'Operations',
      items: [
        { label: 'Sales Orders', href: '/sales/orders', icon: TrendingUp, featureCode: FEATURE_CODES.SALES },
        { label: 'Sales Invoices', href: '/sales/invoices', icon: Receipt, featureCode: FEATURE_CODES.SALES },
        { label: 'Inventory', href: '/inventory/products', icon: Boxes, featureCode: FEATURE_CODES.INVENTORY },
        { label: 'Purchase Orders', href: '/purchase/orders', icon: ShoppingCart, featureCode: FEATURE_CODES.PURCHASE },
        { label: 'Manufacturing', href: '/manufacturing/orders', icon: Factory, featureCode: FEATURE_CODES.MANUFACTURING },
        { label: 'Logistics', href: '/logistics/shipments', icon: Truck, featureCode: FEATURE_CODES.LOGISTICS },
        { label: 'Projects', href: '/projects', icon: Briefcase, featureCode: FEATURE_CODES.PROJECTS },
      ],
    },
    {
      title: 'Finance & Accounts',
      items: [
        { label: 'Journals & Ledger', href: '/accounting/journals', icon: Scale, featureCode: FEATURE_CODES.ACCOUNTING },
        { label: 'Financial Reports', href: '/accounting/reports', icon: BarChart3, featureCode: FEATURE_CODES.ACCOUNTING },
      ],
    },
    {
      title: 'Administration',
      items: [
        { label: 'Company Settings', href: '/settings', icon: Settings, featureCode: FEATURE_CODES.CORE },
        { label: 'Roles & Access', href: '/rbac', icon: Shield, featureCode: FEATURE_CODES.CORE },
      ],
    },
  ];

  const getInitials = (first?: string, last?: string) => {
    return `${(first || 'A')[0]}${(last || 'D')[0]}`.toUpperCase();
  };

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-card/95 backdrop-blur-md transition-shadow duration-200 select-none',
          sidebarCollapsed && isHovered ? 'shadow-2xl' : 'shadow-xs'
        )}
        initial={false}
        animate={{
          width: isExpanded ? 260 : 64,
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 35,
        }}
        onMouseEnter={() => sidebarCollapsed && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center px-3.5 border-b border-border/80 justify-between shrink-0 overflow-hidden">
          <Link href="/dashboard" className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-xs shrink-0 transition-transform hover:scale-105">
              <Building2 className="h-5 w-5" />
            </div>

            <motion.div
              animate={{
                opacity: isExpanded ? 1 : 0,
                width: isExpanded ? 'auto' : 0,
                display: isExpanded ? 'flex' : 'none',
              }}
              transition={{ duration: 0.2 }}
              className="flex-col min-w-0"
            >
              <span className="font-bold text-sm tracking-tight text-foreground truncate block">
                {company?.name || 'BizCore ERP'}
              </span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider block">
                Enterprise Suite
              </span>
            </motion.div>
          </Link>

          {isExpanded && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-7 w-7 text-muted-foreground hover:text-foreground shrink-0 rounded-lg"
              title={sidebarCollapsed ? 'Pin Sidebar Open' : 'Collapse Sidebar'}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Navigation Sections */}
        <ScrollArea className="flex-1 py-3 px-2">
          <div className="space-y-4">
            {sections.map((sec) => {
              const visibleItems = sec.items.filter(
                (item) => !item.featureCode || hasFeature(item.featureCode)
              );

              if (visibleItems.length === 0) return null;

              return (
                <div key={sec.title} className="space-y-1">
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.15 }}
                        className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 mb-1"
                      >
                        {sec.title}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

                    const linkContent = (
                      <Link
                        href={item.href}
                        className={cn(
                          'group/sidebar flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-150',
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-xs font-semibold'
                            : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground',
                          !isExpanded && 'justify-center px-0 h-10 w-10 mx-auto'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4.5 w-4.5 shrink-0 transition-transform duration-150 group-hover/sidebar:scale-110',
                            isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover/sidebar:text-foreground'
                          )}
                        />

                        {isExpanded && (
                          <motion.span
                            initial={{ opacity: 0, x: -4 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -4 }}
                            transition={{ duration: 0.15 }}
                            className="truncate group-hover/sidebar:translate-x-1 transition-transform duration-150"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </Link>
                    );

                    if (!isExpanded) {
                      return (
                        <Tooltip key={item.href}>
                          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                          <TooltipContent side="right" className="text-xs font-medium">
                            {item.label}
                          </TooltipContent>
                        </Tooltip>
                      );
                    }

                    return <div key={item.href}>{linkContent}</div>;
                  })}
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* User Footer Profile */}
        <div className="border-t border-border/80 p-3 shrink-0">
          <div
            className={cn(
              'flex items-center gap-2.5 p-1 rounded-xl transition-colors hover:bg-muted/40',
              !isExpanded ? 'justify-center' : 'justify-between'
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar className="h-8 w-8 shrink-0 border border-border/60">
                <AvatarImage src={user?.avatarUrl || ''} />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                  {getInitials(user?.firstName, user?.lastName)}
                </AvatarFallback>
              </Avatar>

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.15 }}
                  className="flex flex-col min-w-0"
                >
                  <span className="text-xs font-semibold truncate text-foreground leading-tight">
                    {user ? `${user.firstName} ${user.lastName}` : 'Admin User'}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">
                    {user?.email || 'admin@bizcore.io'}
                  </span>
                </motion.div>
              )}
            </div>

            {isExpanded && (
              <div className="flex items-center gap-1 shrink-0">
                <Badge variant="secondary" className="text-[10px] uppercase font-bold px-1.5 py-0.5">
                  {user?.role || 'Admin'}
                </Badge>
                {logout && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => logout()}
                    className="h-7 w-7 text-muted-foreground hover:text-destructive rounded-lg"
                    title="Sign Out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            )}
          </div>

          {!isExpanded && (
            <div className="flex justify-center pt-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-7 w-7 text-muted-foreground hover:text-foreground rounded-lg"
                title="Expand Sidebar"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
