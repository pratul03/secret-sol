'use client';

import * as React from 'react';
import { Plus, Download, Trash2 } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable } from '@/components/custom/DynamicModularTable';
import { StatusBadge } from '@/components/custom/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export interface HorizonRecord {
  id: string;
  code: string;
  title: string;
  owner: string;
  meta: string;
  status: string;
  notes?: string;
}

interface HorizonModuleViewProps {
  title: string;
  description: string;
  moduleLabel: string;
  moduleHref: string;
  moduleKey?: string;
  apiEndpoint?: string;
  allowMutations?: boolean;
  mapRecord?: (raw: Record<string, unknown>) => HorizonRecord;
  createLabel?: string;
  readOnly?: boolean;
  statuses: string[];
  /** @deprecated No longer used; data is loaded live from backend APIs. */
  initialRows?: HorizonRecord[];
  columnsLabels?: [string, string, string, string];
  extraActions?: React.ReactNode;
}

function defaultMapRecord(raw: Record<string, unknown>): HorizonRecord {
  return {
    id: String(raw.id ?? ''),
    code: String(raw.code ?? raw.number ?? raw.documentNumber ?? raw.id ?? '—'),
    title: String(
      raw.title ??
        raw.name ??
        raw.subject ??
        raw.description ??
        raw.email ??
        'Untitled',
    ),
    owner: String(
      raw.owner ??
        raw.customerName ??
        raw.vendorName ??
        raw.assignedTo ??
        raw.type ??
        raw.action ??
        '—',
    ),
    meta: String(
      raw.meta ??
        raw.totalAmount ??
        raw.amount ??
        raw.city ??
        raw.createdAt ??
        '—',
    ),
    status: String(raw.status ?? (raw.isActive === false ? 'INACTIVE' : 'ACTIVE')),
    notes: raw.notes ? String(raw.notes) : undefined,
  };
}

export function HorizonModuleView({
  title,
  description,
  moduleLabel,
  moduleHref,
  moduleKey,
  apiEndpoint,
  allowMutations,
  mapRecord = defaultMapRecord,
  createLabel = 'New entry',
  readOnly = false,
  statuses,
  columnsLabels = ['Reference', 'Item / Title', 'Owner / Party', 'Details'],
  extraActions,
}: HorizonModuleViewProps) {
  const queryClient = useQueryClient();
  const resolvedKey =
    moduleKey ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  const endpoint = apiEndpoint || `/workspace-records/${resolvedKey}`;
  const isMutable = allowMutations ?? !apiEndpoint;

  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [formTitle, setFormTitle] = React.useState('');
  const [formOwner, setFormOwner] = React.useState('');
  const [formMeta, setFormMeta] = React.useState('');
  const [formStatus, setFormStatus] = React.useState(statuses[0] || 'ACTIVE');
  const [formNotes, setFormNotes] = React.useState('');

  const {
    data: rows = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['horizon-module', endpoint],
    queryFn: async () => {
      const res = await api.get(endpoint);
      const payload = res.data;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.items)
            ? payload.items
            : [];
      return list.map((item: Record<string, unknown>) => mapRecord(item));
    },
  });

  const createMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await api.post(endpoint, body);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['horizon-module', endpoint] });
      toast.success(`${title} entry created`);
      setModalOpen(false);
    },
    onError: () => {
      toast.error(`Failed to create ${title.toLowerCase()} entry`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: Record<string, unknown>;
    }) => {
      const res = await api.patch(`${endpoint}/${id}`, body);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['horizon-module', endpoint] });
      toast.success(`${title} record updated`);
      setModalOpen(false);
    },
    onError: () => {
      toast.error(`Failed to update ${title.toLowerCase()} record`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`${endpoint}/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['horizon-module', endpoint] });
      toast.success('Record removed');
      setModalOpen(false);
    },
    onError: () => {
      toast.error('Failed to delete record');
    },
  });

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r: HorizonRecord) => {
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      const matchesQuery =
        !q ||
        r.code.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q) ||
        r.meta.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [rows, search, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setFormTitle('');
    setFormOwner('');
    setFormMeta('');
    setFormStatus(statuses[0] || 'ACTIVE');
    setFormNotes('');
    setModalOpen(true);
  };

  const openEdit = (row: HorizonRecord) => {
    if (readOnly || !isMutable) return;
    setEditingId(row.id);
    setFormTitle(row.title);
    setFormOwner(row.owner);
    setFormMeta(row.meta);
    setFormStatus(row.status);
    setFormNotes(row.notes ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formOwner.trim()) {
      toast.error('Please fill in required fields');
      return;
    }

    const body = {
      title: formTitle.trim(),
      owner: formOwner.trim(),
      meta: formMeta.trim() || '—',
      status: formStatus,
      notes: formNotes.trim() || undefined,
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, body });
    } else {
      createMutation.mutate(body);
    }
  };

  const handleExportCsv = () => {
    const csvRows: string[][] = [
      [columnsLabels[0], columnsLabels[1], columnsLabels[2], columnsLabels[3], 'Status'],
      ...filtered.map((r: HorizonRecord) => [r.code, r.title, r.owner, r.meta, r.status]),
    ];
    const csv = csvRows
      .map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success('CSV exported');
  };

  const columns: ColumnDef<HorizonRecord, unknown>[] = [
    {
      accessorKey: 'code',
      header: columnsLabels[0],
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-primary">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: columnsLabels[1],
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{row.original.title}</span>
      ),
    },
    {
      accessorKey: 'owner',
      header: columnsLabels[2],
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.owner}</span>
      ),
    },
    {
      accessorKey: 'meta',
      header: columnsLabels[3],
      cell: ({ row }) => <span className="text-xs">{row.original.meta}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];

  const primaryStatuses = statuses.slice(0, 2);
  const canCreate = !readOnly && isMutable;

  return (
    <PageShell
      title={title}
      description={description}
      breadcrumbs={[
        { label: 'Workspace', href: '/dashboard' },
        { label: moduleLabel, href: moduleHref },
        { label: title },
      ]}
      actions={
        <>
          {extraActions}
          <Button variant="outline" onClick={handleExportCsv} className="gap-1.5">
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
          {canCreate && (
            <Button onClick={openCreate} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              {createLabel}
            </Button>
          )}
        </>
      }
    >
      {/* Horizon Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter('ALL')}
          className="text-left rounded-[22px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-4 shadow-xs hover:bg-card transition-all"
        >
          <p className="text-xs text-muted-foreground">Total {title}</p>
          <p className="text-2xl font-bold mt-1">{rows.length}</p>
        </button>
        {primaryStatuses.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter((prev) => (prev === st ? 'ALL' : st))}
            className="text-left rounded-[22px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-4 shadow-xs hover:bg-card transition-all"
          >
            <p className="text-xs text-muted-foreground">{st}</p>
            <p className="text-2xl font-bold mt-1">
              {rows.filter((r: HorizonRecord) => r.status === st).length}
            </p>
          </button>
        ))}
      </div>

      {/* Main Glass Table */}
      <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)]">
        <DynamicModularTable
          data={filtered}
          columns={columns}
          isLoading={isLoading}
          search={search}
          onSearchChange={setSearch}
          page={page}
          pageSize={pageSize}
          totalCount={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onRefresh={() => refetch()}
          onRowClick={canCreate ? openEdit : undefined}
          searchPlaceholder={`Search ${title.toLowerCase()}...`}
          filters={
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-40 rounded-xl bg-white/75 dark:bg-card/80 text-xs">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All statuses</SelectItem>
                {statuses.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        />
      </section>

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? `Edit ${title}` : `${createLabel} · ${title}`}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{columnsLabels[1]}</Label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{columnsLabels[2]}</Label>
              <Input
                value={formOwner}
                onChange={(e) => setFormOwner(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">{columnsLabels[3]}</Label>
                <Input
                  value={formMeta}
                  onChange={(e) => setFormMeta(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Status</Label>
                <Select value={formStatus} onValueChange={setFormStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((st) => (
                      <SelectItem key={st} value={st}>
                        {st}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Notes</Label>
              <Input
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
              />
            </div>
            <DialogFooter className="flex items-center justify-between gap-2">
              {editingId && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteMutation.mutate(editingId)}
                  disabled={deleteMutation.isPending}
                  className="mr-auto gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
