'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Shield,
  ShieldCheck,
  Plus,
  Key,
  Lock,
  Trash2,
  SlidersHorizontal,
  Search,
  Sparkles,
  FileText,
  FileSignature,
  BadgePercent,
  Handshake,
  ArrowRightCircle,
  UserPlus,
  UserCog,
  Users,
  CalendarCheck,
  Clock,
  CalendarDays,
  Banknote,
  CreditCard,
  ShoppingBag,
  Receipt,
  Boxes,
  Warehouse,
  ArrowUpDown,
  ShoppingCart,
  Scale,
  BookOpen,
  BarChart3,
  Factory,
  Truck,
  Briefcase,
  Contact,
  Building2,
  Activity,
  Target,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import {
  useRoles,
  usePermissions,
  useCreateRole,
  useDeleteRole,
  useAssignPermission,
  useRemovePermission,
  RoleItem,
  PermissionItem,
} from '@/queries/rbac.queries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

function getPermissionIcon(key: string): React.ElementType {
  // CRM Contracts
  if (key.includes('contracts')) {
    return key.includes('read') ? FileText : FileSignature;
  }
  // CRM Deals
  if (key.includes('deals')) {
    return key.includes('read') ? BadgePercent : Handshake;
  }
  // CRM Leads
  if (key.includes('leads')) {
    if (key.includes('convert')) return ArrowRightCircle;
    if (key.includes('create')) return UserPlus;
    return Target;
  }
  // HRMS Employees
  if (key.includes('employees')) {
    if (key.includes('create')) return UserPlus;
    if (key.includes('update')) return UserCog;
    return Users;
  }
  // HRMS Attendance
  if (key.includes('attendance')) {
    return key.includes('create') ? CalendarCheck : Clock;
  }
  // HRMS Leave
  if (key.includes('leave')) {
    return CalendarDays;
  }
  // HRMS Payroll
  if (key.includes('payroll')) {
    return key.includes('run') ? Banknote : CreditCard;
  }
  // Sales Orders & Invoices
  if (key.includes('sales.orders')) {
    return ShoppingBag;
  }
  if (key.includes('sales.invoices')) {
    return Receipt;
  }
  // Inventory & Stock
  if (key.includes('inventory.products')) {
    return Boxes;
  }
  if (key.includes('inventory.stock')) {
    return key.includes('adjust') ? ArrowUpDown : Warehouse;
  }
  // Purchase
  if (key.includes('purchase')) {
    return ShoppingCart;
  }
  // Accounting
  if (key.includes('accounting.journals')) {
    return key.includes('post') ? Scale : BookOpen;
  }
  if (key.includes('accounting.reports')) {
    return BarChart3;
  }
  // Manufacturing
  if (key.includes('manufacturing')) {
    return Factory;
  }
  // Logistics
  if (key.includes('logistics')) {
    return Truck;
  }
  // Projects
  if (key.includes('projects')) {
    return Briefcase;
  }
  // Core Roles
  if (key.includes('core.roles')) {
    if (key.includes('create')) return ShieldCheck;
    if (key.includes('delete')) return Lock;
    return Shield;
  }
  // Core Users
  if (key.includes('core.users')) {
    return key.includes('create') ? UserPlus : Contact;
  }
  // Core Company
  if (key.includes('core.company')) {
    return Building2;
  }
  // Core Audit
  if (key.includes('core.audit')) {
    return Activity;
  }

  return Key;
}

export default function RbacPage() {
  const { data: roles = [], isLoading: isLoadingRoles, refetch: refetchRoles } = useRoles();
  const { data: permissions = [], isLoading: isLoadingPerms } = usePermissions();

  const createRoleMutation = useCreateRole();
  const deleteRoleMutation = useDeleteRole();
  const assignPermMutation = useAssignPermission();
  const removePermMutation = useRemovePermission();

  // State
  const [search, setSearch] = React.useState('');
  const [activeTab, setActiveTab] = React.useState<'roles' | 'matrix'>('roles');
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [newRoleName, setNewRoleName] = React.useState('');
  const [newRoleDesc, setNewRoleDesc] = React.useState('');
  const [selectedRoleId, setSelectedRoleId] = React.useState<string | null>(null);
  const [permSearch, setPermSearch] = React.useState('');
  const [pendingPermId, setPendingPermId] = React.useState<string | null>(null);

  // Active role selected for editing permissions
  const activeRole = React.useMemo(
    () => roles.find((r) => r.id === selectedRoleId) || null,
    [roles, selectedRoleId],
  );

  // Optimistic local state for assigned permission IDs/keys
  const [assignedPermIds, setAssignedPermIds] = React.useState<Set<string>>(new Set());

  // Synchronize assigned permissions ONLY when opening a different role to prevent re-render flickering
  React.useEffect(() => {
    if (activeRole) {
      const set = new Set<string>();
      activeRole.rolePermissions?.forEach((rp) => {
        if (rp.permissionId) set.add(rp.permissionId);
        if (rp.permission?.id) set.add(rp.permission.id);
        if (rp.permission?.key) set.add(rp.permission.key);
      });
      setAssignedPermIds(set);
    } else {
      setAssignedPermIds(new Set());
    }
  }, [activeRole?.id]);

  // Group permissions by module
  const permissionsByModule = React.useMemo(() => {
    const map: Record<string, PermissionItem[]> = {};
    permissions.forEach((perm) => {
      const mod = perm.module || 'General';
      if (!map[mod]) map[mod] = [];
      map[mod].push(perm);
    });
    return map;
  }, [permissions]);

  // Filtered roles
  const filteredRoles = React.useMemo(() => {
    if (!search.trim()) return roles;
    const q = search.toLowerCase();
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description && r.description.toLowerCase().includes(q)),
    );
  }, [roles, search]);

  // Handle role creation
  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    await createRoleMutation.mutateAsync({
      name: newRoleName.trim().toUpperCase().replace(/\s+/g, '_'),
      description: newRoleDesc.trim() || undefined,
    });

    setNewRoleName('');
    setNewRoleDesc('');
    setIsCreateModalOpen(false);
    refetchRoles();
  };

  // Handle role deletion
  const handleDeleteRole = async (role: RoleItem) => {
    if (role.isSystem) return;
    if (confirm(`Are you sure you want to delete role "${role.name}"?`)) {
      await deleteRoleMutation.mutateAsync(role.id);
      refetchRoles();
    }
  };

  // Toggle permission for selected role with optimistic UI feedback & zero-blink updates
  const handleTogglePermission = async (
    role: RoleItem,
    perm: PermissionItem,
    targetChecked: boolean,
  ) => {
    setPendingPermId(perm.id);

    // 1. Immediate optimistic update in UI
    setAssignedPermIds((prev) => {
      const next = new Set(prev);
      if (targetChecked) {
        next.add(perm.id);
        next.add(perm.key);
      } else {
        next.delete(perm.id);
        next.delete(perm.key);
      }
      return next;
    });

    try {
      if (targetChecked) {
        await assignPermMutation.mutateAsync({
          roleId: role.id,
          permissionId: perm.id,
        });
      } else {
        await removePermMutation.mutateAsync({
          roleId: role.id,
          permissionId: perm.id,
        });
      }
    } catch (err) {
      // Revert optimistic state on error
      setAssignedPermIds((prev) => {
        const next = new Set(prev);
        if (!targetChecked) {
          next.add(perm.id);
          next.add(perm.key);
        } else {
          next.delete(perm.id);
          next.delete(perm.key);
        }
        return next;
      });
      console.error('Failed to toggle permission:', err);
    } finally {
      setPendingPermId(null);
    }
  };

  // Columns definition for Roles Table
  const columns = React.useMemo<ColumnDef<RoleItem, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Role Identifier',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="h-8.5 w-8.5 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
              <Shield className="h-4.5 w-4.5 text-primary" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-mono text-xs font-bold text-foreground tracking-tight">
                {row.original.name}
              </span>
              <span className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                {row.original.description || 'No description provided'}
              </span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'isSystem',
        header: 'Role Class',
        cell: ({ row }) => {
          const isSys = row.original.isSystem;
          return (
            <Badge
              variant="outline"
              className={cn(
                'px-2.5 py-1 rounded-md text-[11px] font-medium border shadow-2xs',
                isSys
                  ? 'bg-blue-50/80 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                  : 'bg-purple-50/80 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800'
              )}
            >
              {isSys ? 'System Built-in' : 'Custom Defined'}
            </Badge>
          );
        },
      },
      {
        id: 'permissionsCount',
        header: 'Assigned Privileges',
        cell: ({ row }) => {
          const count = row.original.rolePermissions?.length ?? 0;
          const isSuper = row.original.name === 'SUPER_ADMIN';
          return (
            <div className="flex items-center gap-2">
              <Key className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              {isSuper ? (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Full Access (*)
                </span>
              ) : (
                <span className="text-xs font-medium text-foreground">
                  <strong className="font-semibold text-foreground">{count}</strong>{' '}
                  <span className="text-muted-foreground">of {permissions.length} privileges</span>
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'isActive',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge status={row.original.isActive !== false ? 'ACTIVE' : 'INACTIVE'} />
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const role = row.original;
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs font-semibold rounded-lg gap-1.5 shadow-2xs hover:bg-accent"
                onClick={() => setSelectedRoleId(role.id)}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                Permissions
              </Button>
              {!role.isSystem && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                  onClick={() => handleDeleteRole(role)}
                  title="Delete Role"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [permissions.length],
  );

  return (
    <PageShell
      title="Roles & Access Control"
      description="Configure role-based access control (RBAC), govern privileges, and oversee employee data access across enterprise modules."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Administration', href: '/settings' },
        { label: 'Roles & Access' },
      ]}
      actions={
        <Button onClick={() => setIsCreateModalOpen(true)} className="gap-1.5 h-9 rounded-lg">
          <Plus className="h-4 w-4" />
          Create Custom Role
        </Button>
      }
    >
      {/* Compact KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-lg border border-border/70 bg-card/60 px-3 py-2 flex items-center justify-between shadow-2xs">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
              Total Roles
            </p>
            <p className="text-sm font-bold text-foreground leading-tight mt-0.5">{roles.length}</p>
          </div>
          <div className="h-7 w-7 rounded-md bg-primary/10 flex items-center justify-center text-primary shrink-0 border border-primary/20">
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
        </div>

        <div className="rounded-lg border border-border/70 bg-card/60 px-3 py-2 flex items-center justify-between shadow-2xs">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
              System Roles
            </p>
            <p className="text-sm font-bold text-foreground leading-tight mt-0.5">
              {roles.filter((r) => r.isSystem).length}
            </p>
          </div>
          <div className="h-7 w-7 rounded-md bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 border border-blue-500/20">
            <Lock className="h-3.5 w-3.5" />
          </div>
        </div>

        <div className="rounded-lg border border-border/70 bg-card/60 px-3 py-2 flex items-center justify-between shadow-2xs">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
              Defined Permissions
            </p>
            <p className="text-sm font-bold text-foreground leading-tight mt-0.5">{permissions.length}</p>
          </div>
          <div className="h-7 w-7 rounded-md bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 border border-amber-500/20">
            <Key className="h-3.5 w-3.5" />
          </div>
        </div>

        <div className="rounded-lg border border-border/70 bg-card/60 px-3 py-2 flex items-center justify-between shadow-2xs">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
              Security Model
            </p>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 leading-tight mt-0.5">
              Strict RBAC
            </p>
          </div>
          <div className="h-7 w-7 rounded-md bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-500/20">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as 'roles' | 'matrix')}
        className="w-full space-y-3"
      >
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <TabsList className="h-9 p-1 bg-muted/80 dark:bg-muted/50 rounded-lg border border-border/60 inline-flex items-center gap-1 shadow-2xs">
            <TabsTrigger
              value="roles"
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold text-muted-foreground transition-all outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 cursor-pointer data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs hover:text-foreground"
            >
              <Shield className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>Enterprise Roles</span>
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded-full text-[10px] font-bold transition-colors leading-none',
                  activeTab === 'roles'
                    ? 'bg-primary/15 text-primary'
                    : 'bg-muted-foreground/15 text-muted-foreground',
                )}
              >
                {roles.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="matrix"
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold text-muted-foreground transition-all outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 cursor-pointer data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs hover:text-foreground"
            >
              <Key className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <span>Permissions Directory</span>
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded-full text-[10px] font-bold transition-colors leading-none',
                  activeTab === 'matrix'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    : 'bg-muted-foreground/15 text-muted-foreground',
                )}
              >
                {permissions.length}
              </span>
            </TabsTrigger>
          </TabsList>

          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Active Policy: <strong className="text-foreground">Enforced</strong></span>
          </div>
        </div>

        {/* Tab 1: Roles Table */}
        <TabsContent value="roles" className="mt-0 space-y-3">
          <DynamicModularTable
            columns={columns}
            data={filteredRoles}
            totalCount={filteredRoles.length}
            isLoading={isLoadingRoles}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search enterprise roles by name or description..."
            onRefresh={() => refetchRoles()}
            emptyMessage="No roles found matching query"
          />
        </TabsContent>

        {/* Tab 2: Permissions Matrix Explorer */}
        <TabsContent value="matrix" className="mt-0 space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-foreground">Permissions Registry</h3>
                <p className="text-xs text-muted-foreground">
                  Complete list of granular capabilities enforced across API endpoints and UI actions.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Filter permissions..."
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                  className="pl-8 h-8.5 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="space-y-4">
              {Object.entries(permissionsByModule).map(([mod, perms]) => {
                const filtered = perms.filter(
                  (p) =>
                    !permSearch ||
                    p.key.toLowerCase().includes(permSearch.toLowerCase()) ||
                    (p.description && p.description.toLowerCase().includes(permSearch.toLowerCase())),
                );

                if (filtered.length === 0) return null;

                return (
                  <div key={mod} className="rounded-lg border border-border/70 overflow-hidden">
                    <div className="bg-muted/40 px-3 py-2 border-b border-border/70 flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                        {mod} Module
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        {filtered.length} privileges
                      </span>
                    </div>

                    <div className="divide-y divide-border/40">
                      {filtered.map((perm) => (
                        <div
                          key={perm.id}
                          className="px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-muted/20 transition-colors"
                        >
                          <div className="flex flex-col">
                            <span className="font-mono text-xs font-bold text-primary">
                              {perm.key}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {perm.description || `Permits ${perm.action} action on ${perm.resource}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border/60">
                              {perm.resource} : {perm.action}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modal: Create Custom Role */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-md p-6 rounded-2xl border-border bg-card shadow-2xl">
          <form onSubmit={handleCreateRole}>
            <DialogHeader className="pb-3 border-b border-border/50">
              <DialogTitle className="text-lg font-bold tracking-tight">Create Custom Role</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Define a tailored access level for specific corporate responsibilities.
              </DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="roleName" className="text-xs font-semibold">
                  Role Code / Identifier <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="roleName"
                  placeholder="e.g. OPERATIONS_AUDITOR"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="font-mono text-xs h-8.5 rounded-lg"
                  required
                />
                <span className="text-[10px] text-muted-foreground">
                  Identifiers will be auto-formatted in uppercase snake_case.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="roleDesc" className="text-xs font-semibold">
                  Role Purpose / Description
                </Label>
                <Input
                  id="roleDesc"
                  placeholder="e.g. Quality assurance team with read-only operations access"
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="text-xs h-8.5 rounded-lg"
                />
              </div>
            </div>

            <DialogFooter className="pt-3 border-t border-border/50 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateModalOpen(false)}
                className="h-8 px-3 rounded-lg text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!newRoleName.trim() || createRoleMutation.isPending}
                className="h-8 px-4 rounded-lg text-xs font-semibold"
              >
                {createRoleMutation.isPending ? 'Creating...' : 'Create Role'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal / Dialog: Manage Role Permissions */}
      <Dialog
        open={Boolean(selectedRoleId)}
        onOpenChange={(open) => !open && setSelectedRoleId(null)}
      >
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-6 rounded-2xl border-border bg-card shadow-2xl">
          <DialogHeader className="pb-3 border-b border-border/50 shrink-0">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Shield className="h-4 w-4 text-primary" />
              </div>
              <DialogTitle className="text-base font-bold tracking-tight">
                Privileges for {activeRole?.name}
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Toggle specific granular permissions assigned to this enterprise role.
            </DialogDescription>
          </DialogHeader>

          {/* Scrollable permissions list */}
          <div className="overflow-y-auto py-3 space-y-4 flex-1 pr-1">
            {activeRole?.name === 'SUPER_ADMIN' ? (
              <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-center">
                <ShieldCheck className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  Universal Super Administrator Access
                </h4>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 max-w-md mx-auto">
                  SUPER_ADMIN possesses wildcard (<code className="font-mono font-bold">*</code>) platform permissions across all current and future system modules.
                </p>
              </div>
            ) : (
              Object.entries(permissionsByModule).map(([mod, perms]) => (
                <div key={mod} className="rounded-xl border border-border/70 overflow-hidden shadow-2xs">
                  <div className="bg-muted/40 px-3.5 py-2 border-b border-border/70 flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                      {mod}
                    </span>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {perms.length} privileges
                    </span>
                  </div>

                  <div className="p-2.5 space-y-2">
                    {perms.map((perm) => {
                      const isAssigned =
                        assignedPermIds.has(perm.id) || assignedPermIds.has(perm.key);
                      const isPending = pendingPermId === perm.id;
                      const PermIcon = getPermissionIcon(perm.key);

                      return (
                        <div
                          key={perm.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border/70 bg-card hover:border-border transition-all shadow-2xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Feature Icon Container matching semantic permission type */}
                            <div
                              className={cn(
                                'h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors shadow-2xs',
                                isAssigned
                                  ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                                  : 'bg-muted text-muted-foreground/60 border border-border/60',
                              )}
                            >
                              <PermIcon className={cn('h-5 w-5', isAssigned ? 'text-white' : 'text-muted-foreground/70')} />
                            </div>

                            {/* Feature Title and Description */}
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                {perm.description || perm.key}
                              </span>
                              <span className="font-mono text-[11px] text-muted-foreground/80 line-clamp-1">
                                {perm.key}
                              </span>
                            </div>
                          </div>

                          {/* Toggle Switch */}
                          <Switch
                            checked={isAssigned}
                            onCheckedChange={(checked) =>
                              activeRole && handleTogglePermission(activeRole, perm, checked)
                            }
                            disabled={isPending}
                            className="shrink-0"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          <DialogFooter className="pt-3 border-t border-border/50 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelectedRoleId(null)}
              className="h-8 px-4 rounded-lg text-xs"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
