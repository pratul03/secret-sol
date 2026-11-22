"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Menu,
  LogOut,
  User as UserIcon,
  Settings,
  Building,
  PanelLeftClose,
  PanelLeftOpen,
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
import { useLogout } from "@/queries/auth.queries";
import { NotificationBell } from "@/components/custom/NotificationBell";

export function Navbar() {
  const router = useRouter();
  const {
    theme,
    setTheme,
    toggleTheme,
    setCommandPaletteOpen,
    setMobileSidebarOpen,
    sidebarCollapsed,
    toggleSidebar,
  } = useUiStore();
  const { user, company } = useAuthStore();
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
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-border/80 bg-white/95 dark:bg-card/95 backdrop-blur-md shadow-[0_1px_3px_0_rgb(0,0,0,0.03)] px-4 md:px-6">
      {/* Left: Mobile Toggle, Desktop Sidebar Toggle & Quick Search */}
      <div className="flex items-center gap-3">
        {/* Mobile Sidebar Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-9 w-9 text-muted-foreground"
          onClick={() => setMobileSidebarOpen(true)}
          title="Open Menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Desktop Sidebar Collapse/Expand Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="hidden md:flex h-9 w-9 text-muted-foreground hover:text-foreground shrink-0"
          onClick={toggleSidebar}
          title={
            sidebarCollapsed
              ? "Expand Sidebar (Ctrl+B)"
              : "Collapse Sidebar (Ctrl+B)"
          }
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-5 w-5" />
          ) : (
            <PanelLeftClose className="h-5 w-5" />
          )}
        </Button>

        {/* Global Search Bar Button */}
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-border/80 bg-muted/45 hover:bg-muted/75 px-3 py-1.5 text-xs text-muted-foreground transition-colors w-48 sm:w-64 md:w-80"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Search modules, records...</span>
          <kbd className="ml-auto pointer-events-none inline-flex h-4 select-none items-center gap-0.5 rounded border border-border bg-white dark:bg-card px-1 font-mono text-[10px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Company Badge, Notifications, Theme, User Menu */}
      <div className="flex items-center gap-2">
        {/* Company context badge */}
        {company && (
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-card text-xs font-medium text-muted-foreground">
            <Building className="h-3.5 w-3.5 text-primary" />
            <span className="truncate max-w-30">{company.name}</span>
          </div>
        )}

        {/* Animated Theme Toggler */}
        <AnimatedThemeToggler
          theme={theme}
          onThemeChange={setTheme}
          variant="circle"
          duration={500}
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors [&_svg]:h-4 [&_svg]:w-4 shrink-0"
          title="Toggle Theme"
        />

        {/* Live Notification Bell */}
        <NotificationBell />

        {/* User Account Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-9 w-9 rounded-full p-0 ml-1"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatarUrl || ""} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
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
                  {user?.email || "admin@bizcore.io"}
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
