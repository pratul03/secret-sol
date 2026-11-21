'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Briefcase, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useProjects } from '@/queries/projects.queries';
import { ProjectItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function ProjectsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useProjects({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<ProjectItem, unknown>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'Project Code',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.code || 'PRJ-2026-001'}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Project Name',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.name || 'Flagship ERP Rollout'}
          </span>
        ),
      },
      {
        accessorKey: 'clientName',
        header: 'Client',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.clientName || 'Acme Group Internal'}
          </span>
        ),
      },
      {
        accessorKey: 'budget',
        header: 'Budget',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{(row.original.budget ?? 1800000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'progress',
        header: 'Progress',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${row.original.progress ?? 65}%` }}
              />
            </div>
            <span className="text-xs font-medium">{row.original.progress ?? 65}%</span>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'IN_PROGRESS'} />,
      },
    ],
    [],
  );

  const projectsList = data?.data || [];
  const totalCount = data?.total ?? projectsList.length;

  return (
    <PageShell
      title="Project Management"
      description="Manage client deliverables, work breakdown structures (WBS), milestones, and timesheets."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Operations', href: '/projects' },
        { label: 'Projects' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={projectsList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects by name or code..."
        onRefresh={() => refetch()}
        emptyMessage="No active projects found"
      />
    </PageShell>
  );
}
