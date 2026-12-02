'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Plus,
  Users,
  Mail,
  Building,
  Briefcase,
  Network,
  Settings2,
  MoreHorizontal,
  Edit2,
  Trash2,
  ExternalLink,
  Users2,
  CheckCircle2,
  Clock,
  Shield,
  Eye,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useEmployees,
  useCreateEmployee,
  useUpdateEmployee,
  useDeleteEmployee,
  useDepartments,
  useTeams,
  useCreateTeam,
  useUpdateTeam,
  useDeleteTeam,
  useOrgHierarchyTree,
} from '@/queries/hrms.queries';
import { EmployeeItem, TeamItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { EmployeeDetailSheet } from './components/EmployeeDetailSheet';
import { EmployeeFormDialog } from './components/EmployeeFormDialog';
import { DepartmentDesignationModal } from './components/DepartmentDesignationModal';
import { OrgChartView } from './components/OrgChartView';
import { TeamsView } from './components/TeamsView';
import { TeamModal } from './components/TeamModal';

export default function EmployeesPage() {
  const [activeTab, setActiveTab] = React.useState('directory');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  // Modals state
  const [selectedEmployee, setSelectedEmployee] = React.useState<EmployeeItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = React.useState(false);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [formInitialData, setFormInitialData] = React.useState<EmployeeItem | null>(null);
  const [isDeptModalOpen, setIsDeptModalOpen] = React.useState(false);

  // Teams modal state
  const [isTeamModalOpen, setIsTeamModalOpen] = React.useState(false);
  const [editingTeam, setEditingTeam] = React.useState<TeamItem | null>(null);

  const { data, isLoading, refetch } = useEmployees({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const { data: departments = [] } = useDepartments();
  const { data: teams = [], isLoading: teamsLoading, refetch: refetchTeams } = useTeams();
  const { data: hierarchyTree = [], isLoading: treeLoading } = useOrgHierarchyTree();

  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();
  const deleteMutation = useDeleteEmployee();

  const createTeamMutation = useCreateTeam();
  const updateTeamMutation = useUpdateTeam();
  const deleteTeamMutation = useDeleteTeam();

  const handleOpenDetail = (emp: EmployeeItem) => {
    setIsFormOpen(false);
    setSelectedEmployee(emp);
    setIsDetailOpen(true);
  };

  const handleOpenCreate = () => {
    setIsDetailOpen(false);
    setFormInitialData(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (emp: EmployeeItem) => {
    setIsDetailOpen(false);
    setFormInitialData(emp);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (formData: Partial<EmployeeItem>) => {
    try {
      if (formInitialData) {
        await updateMutation.mutateAsync({
          id: formInitialData.id,
          data: formData,
        });
        toast.success('Employee profile updated successfully');
      } else {
        await createMutation.mutateAsync(formData);
        toast.success('Employee created successfully');
      }
      setIsFormOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save employee profile');
    }
  };

  const handleStatusChange = async (employeeId: string, newStatus: string) => {
    try {
      await updateMutation.mutateAsync({
        id: employeeId,
        data: { status: newStatus as any },
      });
      toast.success(`Employee status updated to ${newStatus}`);
      if (selectedEmployee && selectedEmployee.id === employeeId) {
        setSelectedEmployee((prev) => (prev ? { ...prev, status: newStatus as any } : null));
      }
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (emp: EmployeeItem) => {
    if (confirm(`Are you sure you want to delete ${emp.firstName} ${emp.lastName}?`)) {
      try {
        await deleteMutation.mutateAsync(emp.id);
        toast.success('Employee removed from directory');
        refetch();
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to delete employee');
      }
    }
  };

  // Team Handlers
  const handleOpenCreateTeam = () => {
    setEditingTeam(null);
    setIsTeamModalOpen(true);
  };

  const handleOpenEditTeam = (team: TeamItem) => {
    setEditingTeam(team);
    setIsTeamModalOpen(true);
  };

  const handleTeamSubmit = async (formData: Partial<TeamItem>) => {
    try {
      if (editingTeam) {
        await updateTeamMutation.mutateAsync({ id: editingTeam.id, data: formData });
        toast.success('Team updated successfully');
      } else {
        await createTeamMutation.mutateAsync(formData);
        toast.success('Team created successfully');
      }
      setIsTeamModalOpen(false);
      refetchTeams();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save team');
    }
  };

  const handleDeleteTeam = async (team: TeamItem) => {
    if (confirm(`Are you sure you want to remove team "${team.name}"?`)) {
      try {
        await deleteTeamMutation.mutateAsync(team.id);
        toast.success('Team removed');
        refetchTeams();
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to delete team');
      }
    }
  };

  const columns = React.useMemo<ColumnDef<EmployeeItem, unknown>[]>(
    () => [
      {
        accessorKey: 'employeeCode',
        header: 'Code',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.employeeCode}
          </span>
        ),
      },
      {
        id: 'fullName',
        header: 'Employee',
        cell: ({ row }) => (
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => handleOpenDetail(row.original)}
          >
            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs ring-1 ring-primary/20 shrink-0">
              {row.original.avatar ? (
                <img src={row.original.avatar} alt={row.original.firstName} className="h-full w-full rounded-full object-cover" />
              ) : (
                `${row.original.firstName?.[0] || ''}${row.original.lastName?.[0] || ''}`
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-medium text-foreground group-hover:text-primary transition truncate flex items-center gap-1.5">
                {row.original.firstName} {row.original.lastName}
                <Eye className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
              </span>
              <span className="text-[11px] text-muted-foreground truncate">{row.original.email}</span>
            </div>
          </div>
        ),
      },
      {
        id: 'department',
        header: 'Department & Team',
        cell: ({ row }) => {
          const dept =
            typeof row.original.department === 'object'
              ? row.original.department?.name
              : row.original.department || '—';
          const team = row.original.team?.name;

          return (
            <div className="flex flex-col text-xs">
              <span className="flex items-center gap-1 text-foreground font-medium">
                <Building className="h-3 w-3 text-muted-foreground" />
                {dept}
              </span>
              {team && (
                <span className="text-[10px] text-primary flex items-center gap-1 mt-0.5 font-medium">
                  <Users2 className="h-3 w-3" /> {team}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: 'designation',
        header: 'Designation',
        cell: ({ row }) => {
          const desig =
            typeof row.original.designation === 'object'
              ? row.original.designation?.name
              : row.original.designation || '—';
          return (
            <span className="text-xs flex items-center gap-1.5 font-medium">
              <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
              {desig}
            </span>
          );
        },
      },
      {
        id: 'manager',
        header: 'Reporting Manager',
        cell: ({ row }) => {
          const mgr = row.original.manager;
          if (!mgr) {
            return (
              <span className="text-[11px] text-muted-foreground italic font-medium">
                Executive Lead
              </span>
            );
          }
          return (
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-secondary text-secondary-foreground text-[10px] font-bold flex items-center justify-center shrink-0">
                {mgr.firstName?.[0]}{mgr.lastName?.[0]}
              </div>
              <span className="text-xs text-foreground font-medium truncate">
                {mgr.firstName} {mgr.lastName}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'ACTIVE'} />,
      },
      {
        accessorKey: 'joiningDate',
        header: 'Joining Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground font-mono">
            {row.original.joiningDate
              ? new Date(row.original.joiningDate).toLocaleDateString()
              : '—'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 cursor-pointer"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48" onClick={(e) => e.stopPropagation()}>
                <DropdownMenuLabel>Employee Actions</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenDetail(row.original);
                  }}
                  className="cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5 mr-2" />
                  View Full Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEdit(row.original);
                  }}
                  className="cursor-pointer"
                >
                  <Edit2 className="h-3.5 w-3.5 mr-2" />
                  Edit Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(row.original);
                  }}
                  className="text-destructive cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                  Delete Profile
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    [],
  );

  const employeeList = data?.data || [];
  const totalCount = data?.total ?? employeeList.length;
  const activeCount = employeeList.filter((e) => e.status === 'ACTIVE').length;
  const probationCount = employeeList.filter(
    (e) => e.status === 'PROBATION' || e.probationStatus === 'IN_PROBATION'
  ).length;

  return (
    <PageShell
      title="Employee Directory & Org Architecture"
      description="Manage enterprise workforce, reporting manager hierarchies, functional squads, and document vaults."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Employees' },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setIsDeptModalOpen(true)}
          >
            <Settings2 className="h-4 w-4" />
            Departments & Roles
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleOpenCreateTeam}
          >
            <Users2 className="h-4 w-4" />
            Create Team
          </Button>
          <Button size="sm" className="gap-1.5" onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Add Employee
          </Button>
        </div>
      }
    >
      {/* Top Stat Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Users className="h-4 w-4 text-primary" /> Total Workforce
          </span>
          <span className="text-2xl font-bold font-mono text-foreground">{totalCount} staff</span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Active Staff
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">{activeCount} confirmed</span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Clock className="h-4 w-4 text-amber-500" /> In Probation
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600">{probationCount} probationers</span>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
            <Users2 className="h-4 w-4 text-blue-500" /> Functional Teams
          </span>
          <span className="text-2xl font-bold font-mono text-blue-600">{teams.length} squads</span>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 max-w-md">
          <TabsTrigger value="directory" className="gap-2">
            <Users className="h-4 w-4" /> Staff Directory
          </TabsTrigger>
          <TabsTrigger value="teams" className="gap-2">
            <Users2 className="h-4 w-4" /> Teams & Leads ({teams.length})
          </TabsTrigger>
          <TabsTrigger value="hierarchy" className="gap-2">
            <Network className="h-4 w-4" /> Reporting Tree
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Directory */}
        <TabsContent value="directory">
          <DynamicModularTable
            columns={columns}
            data={employeeList}
            totalCount={totalCount}
            isLoading={isLoading}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search employees by name, email, or code..."
            onRefresh={() => refetch()}
            onRowClick={(row) => handleOpenDetail(row)}
            emptyMessage="No employees found in directory"
          />
        </TabsContent>

        {/* Tab 2: Teams & Leads */}
        <TabsContent value="teams">
          <TeamsView
            teams={teams}
            isLoading={teamsLoading}
            onOpenCreate={handleOpenCreateTeam}
            onOpenEdit={handleOpenEditTeam}
            onDeleteTeam={handleDeleteTeam}
            onSelectEmployee={handleOpenDetail}
          />
        </TabsContent>

        {/* Tab 3: Hierarchy Tree */}
        <TabsContent value="hierarchy">
          <OrgChartView
            treeData={hierarchyTree}
            isLoading={treeLoading}
            onSelectEmployee={handleOpenDetail}
          />
        </TabsContent>
      </Tabs>

      {/* Slide-over Profile Sheet */}
      <EmployeeDetailSheet
        employee={selectedEmployee}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onEdit={(emp) => {
          setIsDetailOpen(false);
          handleOpenEdit(emp);
        }}
        onStatusChange={handleStatusChange}
        onSelectEmployee={handleOpenDetail}
      />

      {/* Add / Edit Employee Form Modal */}
      <EmployeeFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialData={formInitialData}
        onSubmit={handleFormSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Team Create / Edit Modal */}
      <TeamModal
        open={isTeamModalOpen}
        onOpenChange={setIsTeamModalOpen}
        initialData={editingTeam}
        departments={departments}
        employees={employeeList}
        onSubmit={handleTeamSubmit}
        isLoading={createTeamMutation.isPending || updateTeamMutation.isPending}
      />

      {/* Departments & Designations Modal */}
      <DepartmentDesignationModal
        open={isDeptModalOpen}
        onOpenChange={setIsDeptModalOpen}
      />
    </PageShell>
  );
}
