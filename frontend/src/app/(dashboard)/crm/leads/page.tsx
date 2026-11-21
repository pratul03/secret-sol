'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Target, Plus, Mail, Building, Phone } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge, DynamicModularForm, FormFieldDef } from '@/components/custom';
import { useLeads, useCreateLead } from '@/queries/crm.queries';
import { LeadItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function LeadsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');
  const [isAddOpen, setIsAddOpen] = React.useState(false);

  const { data, isLoading, isFetching, refetch } = useLeads({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const createMutation = useCreateLead();

  const columns = React.useMemo<ColumnDef<LeadItem, unknown>[]>(
    () => [
      {
        accessorKey: 'leadCode',
        header: 'Lead #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.leadCode || (row.original as any).leadNumber || 'LEAD-001'}
          </span>
        ),
      },
      {
        id: 'contact',
        header: 'Lead Name & Company',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">
              {row.original.name || `${(row.original as any).firstName || ''} ${(row.original as any).lastName || ''}`}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Building className="h-3 w-3" />
              {row.original.companyName || '—'}
            </span>
          </div>
        ),
      },
      {
        id: 'communications',
        header: 'Contact Info',
        cell: ({ row }) => (
          <div className="flex flex-col text-xs text-muted-foreground gap-0.5">
            {row.original.email && (
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {row.original.email}
              </span>
            )}
            {row.original.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {row.original.phone}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'source',
        header: 'Source',
        cell: ({ row }) => (
          <span className="text-xs px-2 py-0.5 rounded bg-secondary font-medium">
            {row.original.source || 'WEBSITE'}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'NEW'} />,
      },
    ],
    [],
  );

  const formFields: FormFieldDef[] = [
    { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'e.g. Vikram', required: true },
    { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'e.g. Singhania', required: true },
    { name: 'companyName', label: 'Company Name', type: 'text', placeholder: 'Tata Enterprise', required: true },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'vikram@example.com' },
    { name: 'phone', label: 'Phone', type: 'phone', placeholder: '+91 99201 12345' },
    {
      name: 'source',
      label: 'Source',
      type: 'select',
      options: [
        { label: 'Website', value: 'WEBSITE' },
        { label: 'Referral', value: 'REFERRAL' },
        { label: 'Campaign', value: 'CAMPAIGN' },
        { label: 'Inbound Call', value: 'INBOUND' },
      ],
    },
  ];

  const handleCreate = async (values: Record<string, unknown>) => {
    await createMutation.mutateAsync({
      ...values,
      status: 'NEW',
    } as any);
    setIsAddOpen(false);
    refetch();
  };

  const leadsList = data?.data || [];
  const totalCount = data?.total ?? leadsList.length;

  return (
    <PageShell
      title="CRM Leads Pipeline"
      description="Capture, qualify, and convert enterprise customer inquiries into closed opportunities."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'CRM', href: '/crm/leads' },
        { label: 'Leads' },
      ]}
      actions={
        <Button onClick={() => setIsAddOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Lead
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={leadsList}
        totalCount={totalCount}
        isLoading={isLoading}
        isFetching={isFetching}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search leads by contact name or company..."
        onRefresh={() => refetch()}
        emptyMessage="No leads found in pipeline"
      />

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
            <DialogDescription>
              Create a new prospect entry in your sales CRM.
            </DialogDescription>
          </DialogHeader>
          <DynamicModularForm
            sections={[{ id: 'leadInfo', title: 'Lead Details', fields: formFields }]}
            onSubmit={handleCreate}
            submitLabel="Save Lead"
            isLoading={createMutation.isPending}
            onCancel={() => setIsAddOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
