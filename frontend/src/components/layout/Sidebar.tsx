"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  UserCheck,
  Award,
  UserMinus,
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui.store";
import { useAuthStore } from "@/stores/auth.store";
import { FEATURE_CODES } from "@/stores/feature.store";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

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
  const { user, company, hasFeature } = useAuthStore();

  const sections: NavSection[] = [
    {
      title: "Overview",
      items: [
        { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        {
          label: "Ask AI",
          href: "/ask",
          icon: Sparkles,
          featureCode: FEATURE_CODES.ASK_AI,
        },
        {
          label: "Analytics",
          href: "/analytics/overview",
          icon: BarChart3,
          featureCode: FEATURE_CODES.ANALYTICS,
        },
      ],
    },
    {
      title: "Human Resources",
      items: [
        {
          label: "Employees",
          href: "/hrms/employees",
          icon: Users,
          featureCode: FEATURE_CODES.HR_EMPLOYEE,
        },
        {
          label: "Attendance",
          href: "/hrms/attendance",
          icon: Clock,
          featureCode: FEATURE_CODES.HR_ATTENDANCE,
        },
        {
          label: "Leave",
          href: "/hrms/leave",
          icon: CalendarCheck,
          featureCode: FEATURE_CODES.HR_LEAVE,
        },
        {
          label: "Payroll",
          href: "/hrms/payroll",
          icon: CreditCard,
          featureCode: FEATURE_CODES.HR_PAYROLL,
        },
        {
          label: "Expenses",
          href: "/hrms/expenses",
          icon: Receipt,
          featureCode: FEATURE_CODES.HR_EMPLOYEE,
        },
        {
          label: "Recruitment",
          href: "/hrms/recruitment",
          icon: Briefcase,
          featureCode: FEATURE_CODES.HR_EMPLOYEE,
        },
        {
          label: "Onboarding",
          href: "/hrms/onboarding",
          icon: UserCheck,
          featureCode: FEATURE_CODES.HR_EMPLOYEE,
        },
        {
          label: "Performance",
          href: "/hrms/performance",
          icon: Award,
          featureCode: FEATURE_CODES.HR_EMPLOYEE,
        },
        {
          label: "Offboarding",
          href: "/hrms/offboarding",
          icon: UserMinus,
          featureCode: FEATURE_CODES.HR_EMPLOYEE,
        },
      ],
    },
    {
      title: "Customer Relations",
      items: [
        {
          label: "Leads",
          href: "/crm/leads",
          icon: Target,
          featureCode: FEATURE_CODES.CRM_LEADS,
        },
        {
          label: "Deals",
          href: "/crm/deals",
          icon: BadgePercent,
          featureCode: FEATURE_CODES.CRM_DEALS,
        },
        {
          label: "Contracts",
          href: "/crm/contracts",
          icon: FileSignature,
          featureCode: FEATURE_CODES.CRM_CONTRACTS,
        },
      ],
    },
    {
      title: "Operations",
      items: [
        {
          label: "Sales Orders",
          href: "/sales/orders",
          icon: TrendingUp,
          featureCode: FEATURE_CODES.SALES,
        },
        {
          label: "Sales Invoices",
          href: "/sales/invoices",
          icon: Receipt,
          featureCode: FEATURE_CODES.SALES,
        },
        {
          label: "Inventory",
          href: "/inventory/products",
          icon: Boxes,
          featureCode: FEATURE_CODES.INVENTORY,
        },
        {
          label: "Purchase Orders",
          href: "/purchase/orders",
          icon: ShoppingCart,
          featureCode: FEATURE_CODES.PURCHASE,
        },
        {
          label: "Manufacturing",
          href: "/manufacturing/orders",
          icon: Factory,
          featureCode: FEATURE_CODES.MANUFACTURING,
        },
        {
          label: "Logistics",
          href: "/logistics/shipments",
          icon: Truck,
          featureCode: FEATURE_CODES.LOGISTICS,
        },
        {
          label: "Projects",
          href: "/projects",
          icon: Briefcase,
          featureCode: FEATURE_CODES.PROJECTS,
        },
      ],
    },
    {
      title: "Finance & Accounts",
      items: [
        {
          label: "Journals & Ledger",
          href: "/accounting/journals",
          icon: Scale,
          featureCode: FEATURE_CODES.ACCOUNTING,
        },
        {
          label: "Financial Reports",
          href: "/accounting/reports",
          icon: BarChart3,
          featureCode: FEATURE_CODES.ACCOUNTING,
        },
      ],
    },
    {
      title: "Administration",
      items: [
        {
          label: "Company Settings",
          href: "/settings",
          icon: Settings,
          featureCode: FEATURE_CODES.CORE,
        },
        {
          label: "Roles & Access",
          href: "/rbac",
          icon: Shield,
          featureCode: FEATURE_CODES.CORE,
        },
      ],
    },
  ];

  const getInitials = (first?: string, last?: string) => {
    return `${(first || "A")[0]}${(last || "D")[0]}`.toUpperCase();
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex flex-col border-r border-border bg-card transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "w-16" : "w-64",
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 items-center px-3 border-b border-border",
            sidebarCollapsed ? "justify-center relative" : "justify-between",
          )}
        >
          {!sidebarCollapsed ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 px-2 truncate"
              >
                <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-xs shrink-0">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="flex flex-col truncate">
                  <span className="font-bold text-sm tracking-tight text-foreground truncate">
                    {company?.name || "BizCore ERP"}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                    Enterprise Platform
                  </span>
                </div>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-7 w-7 text-muted-foreground hover:text-foreground shrink-0"
                title="Collapse Sidebar (Ctrl+B)"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <div className="flex items-center justify-center w-full relative">
              <Link href="/dashboard" title="Dashboard">
                <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-xs hover:scale-105 transition-transform">
                  <Building2 className="h-5 w-5" />
                </div>
              </Link>

              {/* Floating Expand Button on right border */}
              <Button
                variant="outline"
                size="icon"
                onClick={toggleSidebar}
                className="absolute -right-5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full border border-border bg-background shadow-md hover:bg-muted text-muted-foreground hover:text-foreground z-40 transition-transform hover:scale-110"
                title="Expand Sidebar (Ctrl+B)"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>

        {/* Navigation Sections */}
        <ScrollArea className="flex-1 py-3 px-2">
          <div className="space-y-4">
            {sections.map((sec) => {
              const visibleItems = sec.items.filter(
                (item) => !item.featureCode || hasFeature(item.featureCode),
              );

              if (visibleItems.length === 0) return null;

              return (
                <div key={sec.title} className="space-y-1">
                  {!sidebarCollapsed && (
                    <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 mb-1">
                      {sec.title}
                    </p>
                  )}

                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(item.href + "/");

                    const linkContent = (
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2 text-xs font-medium transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          sidebarCollapsed &&
                            "justify-center px-0 h-10 w-10 mx-auto",
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive
                              ? "text-primary-foreground"
                              : "text-muted-foreground",
                          )}
                        />
                        {!sidebarCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </Link>
                    );

                    if (sidebarCollapsed) {
                      return (
                        <Tooltip key={item.href}>
                          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                          <TooltipContent side="right" className="text-xs">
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
        <div className="border-t border-border p-3">
          <div
            className={cn(
              "flex items-center gap-2.5 p-1 rounded-lg",
              sidebarCollapsed ? "justify-center" : "justify-between",
            )}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarImage src={user?.avatarUrl || ""} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                  {getInitials(user?.firstName, user?.lastName)}
                </AvatarFallback>
              </Avatar>

              {!sidebarCollapsed && (
                <div className="flex flex-col truncate">
                  <span className="text-xs font-semibold truncate text-foreground">
                    {user ? `${user.firstName} ${user.lastName}` : "Admin User"}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate">
                    {user?.email || "admin@bizcore.io"}
                  </span>
                </div>
              )}
            </div>

            {!sidebarCollapsed && (
              <Badge
                variant="secondary"
                className="text-[10px] uppercase font-bold shrink-0"
              >
                {user?.role || "Admin"}
              </Badge>
            )}
          </div>

          {sidebarCollapsed && (
            <div className="flex justify-center pt-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-7 w-7 text-muted-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
