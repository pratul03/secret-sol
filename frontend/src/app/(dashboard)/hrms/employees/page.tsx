'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Users, Mail, Phone, Building } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge, DynamicModularForm, FormFieldDef } from '@/components/custom';
import { useEmployees, useCreateEmployee } from '@/queries/hrms.queries';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface EmployeeData {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: { name: string } | string;
  designation?: { name: string } | string;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  joiningDate?: string;
}

const EMPLOYEE_FORM_FIELDS: FormFieldDef[] = [
  { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'e.g. Rahul', required: true },
  { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'e.g. Verma', required: true },
  { name: 'email', label: 'Work Email', type: 'email', placeholder: 'rahul@bizcore.io', required: true },
  { name: 'phone', label: 'Contact Phone', type: 'phone', placeholder: '+91 98765 43210' },
  { name: 'department', label: 'Department', type: 'text', placeholder: 'e.g. Finance & Accounts' },
  { name: 'designation', label: 'Designation', type: 'text', placeholder: 'e.g. Senior Accountant' },
  {
    name: 'gender',
    label: 'Gender',
    type: 'select',
    options: [
      { label: 'Male', value: 'MALE' },
      { label: 'Female', value: 'FEMALE' },
      { label: 'Other', value: 'OTHER' },
    ],
  },
  { name: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
  { name: 'joiningDate', label: 'Joining Date', type: 'date', colSpan: 2 },
];

const EMPLOYEE_FORM_SECTIONS = [
  { id: 'empInfo', title: 'Employee Details', fields: EMPLOYEE_FORM_FIELDS },
];

export default function EmployeesPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');
  const [isAddOpen, setIsAddOpen] = React.useState(false);

  const { data, isLoading, isFetching, refetch } = useEmployees({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const createMutation = useCreateEmployee();

  const columns = React.useMemo<ColumnDef<EmployeeData, unknown>[]>(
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
        header: 'Full Name',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">
              {row.original.firstName} {row.original.lastName}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {row.original.email}
            </span>
          </div>
        ),
      },
      {
        id: 'department',
        header: 'Department',
        cell: ({ row }) => {
          const dept =
            typeof row.original.department === 'object'
              ? row.original.department?.name
              : row.original.department || '—';
          return (
            <span className="text-sm flex items-center gap-1.5 text-muted-foreground">
              <Building className="h-3.5 w-3.5" />
              {dept}
            </span>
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
          return <span className="text-sm font-medium">{desig}</span>;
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
          <span className="text-xs text-muted-foreground">
            {row.original.joiningDate
              ? new Date(row.original.joiningDate).toLocaleDateString()
              : '—'}
          </span>
        ),
      },
    ],
    [],
  );

  const handleCreate = async (values: Record<string, unknown>) => {
    await createMutation.mutateAsync({
      ...values,
      status: 'ACTIVE',
    } as any);
    setIsAddOpen(false);
    refetch();
  };

  const employeesList = (data?.data as unknown as EmployeeData[]) || [];
  const totalCount = data?.total ?? employeesList.length;

  return (
    <PageShell
      title="Employee Directory"
      description="Manage enterprise staff, profiles, departments, and payroll credentials."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'HRMS', href: '/hrms/employees' },
        { label: 'Employees' },
      ]}
      actions={
        <Button onClick={() => setIsAddOpen(true)} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          Add Employee
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={employeesList}
        totalCount={totalCount}
        isLoading={isLoading}
        isFetching={isFetching}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search employees by name, email, or code..."
        onRefresh={() => refetch()}
        emptyMessage="No employees found in directory"
      />

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-xl p-6 rounded-2xl border-border bg-card shadow-2xl">
          <DialogHeader className="pb-3 border-b border-border/50">
            <DialogTitle className="text-lg font-bold tracking-tight">Add New Employee</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Enter employee credentials, contact details, and department assignment.
            </DialogDescription>
          </DialogHeader>
          <DynamicModularForm
            sections={EMPLOYEE_FORM_SECTIONS}
            variant="plain"
            onSubmit={handleCreate}
            submitLabel="Save Employee"
            isLoading={createMutation.isPending}
            onCancel={() => setIsAddOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
