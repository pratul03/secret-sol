'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Clock,
  CalendarCheck,
  CreditCard,
  Target,
  BadgePercent,
  FileSignature,
  TrendingUp,
  Boxes,
  ShoppingCart,
  Factory,
  Truck,
  Scale,
  Briefcase,
  BarChart3,
  Sparkles,
  Settings,
  LayoutDashboard,
} from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useUiStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { FEATURE_CODES } from '@/stores/feature.store';

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUiStore();
  const { hasFeature } = useAuthStore();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const runCommand = (command: () => void) => {
    setCommandPaletteOpen(false);
    command();
  };

  const navItems = [
    {
      label: 'Executive Dashboard',
      route: '/dashboard',
      icon: LayoutDashboard,
      feature: null,
    },
    {
      label: 'Ask AI Assistant',
      route: '/ask',
      icon: Sparkles,
      feature: FEATURE_CODES.ASK_AI,
    },
    {
      label: 'Employees Directory',
      route: '/hrms/employees',
      icon: Users,
      feature: FEATURE_CODES.HR_EMPLOYEE,
    },
    {
      label: 'Attendance & Punches',
      route: '/hrms/attendance',
      icon: Clock,
      feature: FEATURE_CODES.HR_ATTENDANCE,
    },
    {
      label: 'Leave Applications',
      route: '/hrms/leave',
      icon: CalendarCheck,
      feature: FEATURE_CODES.HR_LEAVE,
    },
    {
      label: 'Payroll Runs',
      route: '/hrms/payroll',
      icon: CreditCard,
      feature: FEATURE_CODES.HR_PAYROLL,
    },
    {
      label: 'CRM Leads',
      route: '/crm/leads',
      icon: Target,
      feature: FEATURE_CODES.CRM_LEADS,
    },
    {
      label: 'Deals Pipeline',
      route: '/crm/deals',
      icon: BadgePercent,
      feature: FEATURE_CODES.CRM_DEALS,
    },
    {
      label: 'Client Contracts',
      route: '/crm/contracts',
      icon: FileSignature,
      feature: FEATURE_CODES.CRM_CONTRACTS,
    },
    {
      label: 'Sales Orders',
      route: '/sales/orders',
      icon: TrendingUp,
      feature: FEATURE_CODES.SALES,
    },
    {
      label: 'Sales Invoices & GST',
      route: '/sales/invoices',
      icon: TrendingUp,
      feature: FEATURE_CODES.SALES,
    },
    {
      label: 'Product Catalog',
      route: '/inventory/products',
      icon: Boxes,
      feature: FEATURE_CODES.INVENTORY,
    },
    {
      label: 'Purchase Orders',
      route: '/purchase/orders',
      icon: ShoppingCart,
      feature: FEATURE_CODES.PURCHASE,
    },
    {
      label: 'Manufacturing & BOMs',
      route: '/manufacturing/orders',
      icon: Factory,
      feature: FEATURE_CODES.MANUFACTURING,
    },
    {
      label: 'Logistics & Dispatch',
      route: '/logistics/shipments',
      icon: Truck,
      feature: FEATURE_CODES.LOGISTICS,
    },
    {
      label: 'Journal Entries & Ledger',
      route: '/accounting/journals',
      icon: Scale,
      feature: FEATURE_CODES.ACCOUNTING,
    },
    {
      label: 'Financial P&L and Balance Sheet',
      route: '/accounting/reports',
      icon: Scale,
      feature: FEATURE_CODES.ACCOUNTING,
    },
    {
      label: 'Projects & Tasks',
      route: '/projects',
      icon: Briefcase,
      feature: FEATURE_CODES.PROJECTS,
    },
    {
      label: 'Analytics & KPIs',
      route: '/analytics/overview',
      icon: BarChart3,
      feature: FEATURE_CODES.ANALYTICS,
    },
    {
      label: 'Company Settings',
      route: '/settings',
      icon: Settings,
      feature: FEATURE_CODES.CORE,
    },
  ];

  return (
    <CommandDialog
      open={commandPaletteOpen}
      onOpenChange={setCommandPaletteOpen}
    >
      <CommandInput placeholder="Type a command or search modules..." />
      <CommandList>
        <CommandEmpty>No matching modules found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          {navItems
            .filter((item) => item.feature === null || hasFeature(item.feature))
            .map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem
                  key={item.route}
                  onSelect={() => runCommand(() => router.push(item.route))}
                  className="flex items-center gap-2 py-2 cursor-pointer"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span>{item.label}</span>
                </CommandItem>
              );
            })}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
