"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Menu,
  LogOut,
  User as UserIcon,
  Settings,
  Building,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { useUiStore } from "@/stores/ui.store";
import { useAuthStore } from "@/stores/auth.store";
import { getActiveHorizonModule } from "@/lib/horizon-nav";
import { useLogout } from "@/queries/auth.queries";
import { NotificationBell } from "@/components/custom/NotificationBell";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const {
    theme,
    setTheme,
    setCommandPaletteOpen,
    setMobileSidebarOpen,
    sidebarCollapsed,
    toggleSidebar,
    subnavCollapsed,
    toggleSubnav,
  } = useUiStore();
  const { user, company, hasFeature } = useAuthStore();
  const activeModule = React.useMemo(
    () => getActiveHorizonModule(pathname),
    [pathname],
  );
  const hasMultiplePages = React.useMemo(
    () =>
      (activeModule.pages ?? []).filter(
        (p) => !p.featureCode || hasFeature(p.featureCode),
      ).length > 1,
    [activeModule, hasFeature],
  );
  const logoutMutation = useLogout();

  // Sync initial theme once on mount
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme");
      const hasDarkClass = document.documentElement.classList.contains("dark");
      if (savedTheme === "dark" || (savedTheme === null && hasDarkClass)) {
        setTheme("dark");
      } else if (savedTheme === "light") {
        setTheme("light");
      }
    }
  }, []); // Run ONLY once on mount

  // Keyboard shortcut: Cmd+B / Ctrl+B to toggle sidebar
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
  };

  const getInitials = (first?: string, last?: string) => {
    return `${(first || "A")[0]}${(last || "D")[0]}`.toUpperCase();
  };

  return (
    <header className="flex h-[78px] w-full items-center justify-between border-b border-border/60 px-4 sm:px-6 lg:px-10 max-w-[1860px]">
      {/* Left: Mobile Toggle, Restore Subnav & Horizon Breadcrumb */}
      <div className="flex items-center gap-3">
        {/* Mobile Sidebar Toggle */}
        <Button
          variant="outline"
          size="icon"
          className="md:hidden h-9 w-9 rounded-full bg-white/75 dark:bg-card/80 text-muted-foreground"
          onClick={() => setMobileSidebarOpen(true)}
          title="Open Menu"
        >
          <Menu className="h-4 w-4" />
        </Button>

        {/* Restore Level 2 Subnav Toggle (shown when folded) */}
        {hasMultiplePages && subnavCollapsed && (
          <Button
            variant="outline"
            size="icon"
            className="hidden lg:flex h-9 w-9 rounded-full bg-white/75 dark:bg-card/80 text-muted-foreground hover:text-foreground shrink-0"
            onClick={toggleSubnav}
            title="Show module pages"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        )}

        {/* Horizon Breadcrumb Trail */}
        <nav
          aria-label="Breadcrumb"
          className="hidden sm:flex items-center gap-2 text-[13px] text-muted-foreground"
        >
          <span className="hover:text-foreground transition-colors">Workspace</span>
          {segments.map((seg, idx) => (
            <React.Fragment key={`${seg}-${idx}`}>
              <ChevronRight className="h-3.5 w-3.5 opacity-45" />
              <span
                className={
                  idx === segments.length - 1
                    ? "font-bold text-foreground capitalize"
                    : "capitalize"
                }
              >
                {seg === "dashboard" ? "Overview" : seg.replace(/-/g, " ")}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right: Search Pill, Theme, Bell, User */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-2 rounded-[14px] border border-white/80 dark:border-white/10 bg-white/75 dark:bg-card/80 backdrop-blur-xl hover:bg-card px-3 py-2 text-[13px] text-muted-foreground transition-all w-44 sm:w-60 shadow-xs"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Search</span>
          <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-0.5 rounded-md border border-border/80 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            ⌘ K
          </kbd>
        </button>

        {/* Animated Theme Toggler */}
        <AnimatedThemeToggler
          theme={theme}
          onThemeChange={setTheme}
          variant="circle"
          duration={500}
          className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-white/80 dark:border-white/10 bg-white/75 dark:bg-card/80 backdrop-blur-xl text-muted-foreground hover:text-foreground transition-colors [&_svg]:h-4 [&_svg]:w-4 shrink-0"
          title="Toggle Theme"
        />

        {/* Live Notification Bell */}
        <NotificationBell />

        {/* User Account Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-9 w-9 rounded-full p-0"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatarUrl || ""} />
                <AvatarFallback className="bg-secondary text-secondary-foreground font-bold text-xs">
                  {getInitials(user?.firstName, user?.lastName)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-semibold leading-none text-foreground">
                  {user
                    ? `${user.firstName} ${user.lastName}`
                    : "Administrator"}
                </p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email || "admin@solerp.io"}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => router.push("/settings")}
              className="cursor-pointer text-xs"
            >
              <Settings className="mr-2 h-4 w-4" />
              <span>Company Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => router.push("/rbac")}
              className="cursor-pointer text-xs"
            >
              <UserIcon className="mr-2 h-4 w-4" />
              <span>Roles & Access</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer text-xs text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
