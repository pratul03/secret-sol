'use client';

import * as React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/custom';
import { cn } from '@/lib/utils';
import { EmployeeItem, EmployeeDocumentItem } from '@/types/modules.types';
import {
  Mail,
  Phone,
  Building,
  Briefcase,
  Calendar,
  CreditCard,
  ShieldCheck,
  User,
  Edit2,
  CheckCircle,
  AlertTriangle,
  Clock,
  MapPin,
  FileText,
  Upload,
  Users2,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  Trash2,
  Check,
  Copy,
  Sparkles,
  Droplets,
  HeartHandshake,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import {
  useEmployeeDocuments,
  useCreateEmployeeDocument,
  useUpdateEmployeeDocumentStatus,
  useDeleteEmployeeDocument,
} from '@/queries/hrms.queries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface EmployeeDetailSheetProps {
  employee: EmployeeItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (employee: EmployeeItem) => void;
  onStatusChange: (employeeId: string, newStatus: string) => void;
  onSelectEmployee?: (employee: EmployeeItem) => void;
}

export function EmployeeDetailSheet({
  employee,
  open,
  onOpenChange,
  onEdit,
  onStatusChange,
  onSelectEmployee,
}: EmployeeDetailSheetProps) {
  const [activeTab, setActiveTab] = React.useState('employment');
  const [isDocModalOpen, setIsDocModalOpen] = React.useState(false);
  const [newDocData, setNewDocData] = React.useState({
    title: '',
    documentType: 'RESUME',
    fileName: '',
    fileUrl: '',
  });

  const employeeId = employee?.id || '';
  const { data: documents = [], refetch: refetchDocs } = useEmployeeDocuments(employeeId);
  const createDocMutation = useCreateEmployeeDocument(employeeId);
  const updateDocStatusMutation = useUpdateEmployeeDocumentStatus(employeeId);
  const deleteDocMutation = useDeleteEmployeeDocument(employeeId);

  // Early return safely placed AFTER all React hooks
  if (!employee) return null;

  const departmentName =
    typeof employee.department === 'object'
      ? employee.department?.name
      : employee.department || 'General';

  const designationName =
    typeof employee.designation === 'object'
      ? employee.designation?.name
      : employee.designation || 'Staff';

  const initials = `${employee.firstName?.[0] || ''}${employee.lastName?.[0] || ''}`.toUpperCase();

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDocMutation.mutateAsync({
        title: newDocData.title.trim(),
        documentType: newDocData.documentType as any,
        fileName: newDocData.fileName.trim() || `${newDocData.title.toLowerCase().replace(/\s+/g, '_')}.pdf`,
        fileUrl: newDocData.fileUrl.trim() || `https://storage.bizcore.io/docs/${newDocData.fileName.trim() || 'doc.pdf'}`,
        fileSize: 1048576,
        mimeType: 'application/pdf',
      });
      toast.success('Document uploaded to employee vault');
      setIsDocModalOpen(false);
      setNewDocData({ title: '', documentType: 'RESUME', fileName: '', fileUrl: '' });
      refetchDocs();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to upload document');
    }
  };

  const handleVerifyDoc = async (docId: string, status: string) => {
    try {
      await updateDocStatusMutation.mutateAsync({ docId, status });
      toast.success(`Document marked as ${status}`);
      refetchDocs();
    } catch (err: any) {
      toast.error('Failed to update document status');
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      try {
        await deleteDocMutation.mutateAsync(docId);
        toast.success('Document deleted');
        refetchDocs();
      } catch (err: any) {
        toast.error('Failed to delete document');
      }
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const tabList = [
    { id: 'employment', label: 'Role & Squad', icon: Users2 },
    { id: 'personal', label: 'Personal', icon: User },
    { id: 'address', label: 'Address', icon: MapPin },
    { id: 'statutory', label: 'Bank & Tax', icon: CreditCard },
    { id: 'documents', label: `Vault (${documents.length})`, icon: FileText },
  ];

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-2xl lg:max-w-[720px] overflow-y-auto p-0 flex flex-col border-l border-border/70 bg-card shadow-2xl">
          {/* Executive Header Banner with safe right padding to avoid close button overlap */}
          <div className="bg-gradient-to-b from-card via-card/95 to-background p-6 pr-16 border-b border-border/50">
            <SheetHeader className="text-left">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="h-13 w-13 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 text-primary flex items-center justify-center font-bold text-base ring-2 ring-primary/20 shadow-xs shrink-0 overflow-hidden">
                    {employee.avatar ? (
                      <img src={employee.avatar} alt={employee.firstName} className="h-full w-full rounded-2xl object-cover" />
                    ) : (
                      initials || <User className="h-6 w-6" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <SheetTitle className="text-base font-bold text-foreground tracking-tight flex items-center gap-2 truncate">
                      <span className="truncate">{employee.firstName} {employee.lastName}</span>
                    </SheetTitle>
                    <SheetDescription className="flex items-center gap-1.5 mt-0.5 text-xs">
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-muted/80 text-foreground border border-border/40">
                        {employee.employeeCode}
                      </span>
                      <span className="text-muted-foreground/60">•</span>
                      <span className="font-medium text-muted-foreground truncate">{designationName}</span>
                    </SheetDescription>
                    <div className="flex items-center flex-wrap gap-1.5 mt-2">
                      <StatusBadge status={employee.status || 'ACTIVE'} />
                      {employee.probationStatus === 'IN_PROBATION' && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          Probation ({employee.probationPeriodDays || 90}d)
                        </span>
                      )}
                      {employee.workMode && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted/80 text-muted-foreground border border-border/40">
                          {employee.workMode}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      onEdit(employee);
                    }}
                    className="h-8 px-3 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 shadow-2xs gap-1.5"
                  >
                    <Edit2 className="h-3 w-3" /> Edit
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 px-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground bg-muted/60 border border-border/50">
                        Status ▾
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl w-36">
                      <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Change Status</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onStatusChange(employee.id, 'ACTIVE')} className="text-xs">
                        Mark Active
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onStatusChange(employee.id, 'ON_LEAVE')} className="text-xs">
                        On Leave
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onStatusChange(employee.id, 'PROBATION')} className="text-xs">
                        Probation
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onStatusChange(employee.id, 'TERMINATED')} className="text-xs text-destructive">
                        Terminated
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </SheetHeader>
          </div>

          {/* Sleek High-Contrast Full-Width Segmented Pill Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
            <div className="px-5 py-2.5 border-b border-border/40 bg-muted/20">
              <TabsList className="bg-muted/80 p-1 rounded-xl h-9.5 w-full grid grid-cols-5 gap-1 border border-border/50 shadow-inner">
                {tabList.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className={cn(
                        "rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 h-7.5 py-0 px-1 truncate cursor-pointer",
                        isActive
                          ? "!bg-primary !text-primary-foreground shadow-md ring-1 ring-primary/40 font-bold"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/50 font-medium"
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5 shrink-0", isActive ? "!text-primary-foreground" : "text-muted-foreground")} />
                      <span className="truncate">{tab.label}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>

            {/* Scrollable Tab Content Container */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Tab 1: Role & Squad */}
              <TabsContent value="employment" className="m-0 space-y-3.5 focus-visible:outline-none">
                {/* Reporting Manager Card */}
                <div className="rounded-xl border border-border/60 bg-gradient-to-br from-card to-background p-3.5 space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                      <User className="h-3 w-3 text-primary" /> Direct Reporting Manager
                    </span>
                    {employee.manager && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/40">
                        {employee.manager.employeeCode}
                      </span>
                    )}
                  </div>
                  {employee.manager ? (
                    <div
                      onClick={() => onSelectEmployee?.(employee.manager as any)}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-border/40 bg-background/70 hover:border-primary/40 hover:bg-background transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs ring-1 ring-primary/20 shrink-0">
                          {employee.manager.avatar ? (
                            <img src={employee.manager.avatar} alt={employee.manager.firstName} className="h-full w-full rounded-xl object-cover" />
                          ) : (
                            `${employee.manager.firstName?.[0] || ''}${employee.manager.lastName?.[0] || ''}`
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-foreground group-hover:text-primary transition-colors truncate">
                            {employee.manager.firstName} {employee.manager.lastName}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {typeof employee.manager.designation === 'object'
                              ? employee.manager.designation?.name
                              : 'Manager'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl border border-dashed border-border/60 bg-muted/10 text-center">
                      <p className="text-xs text-muted-foreground italic">Top-Level Executive (No Reporting Manager)</p>
                    </div>
                  )}
                </div>

                {/* Squad Card */}
                <div className="rounded-xl border border-border/60 bg-gradient-to-br from-card to-background p-3.5 space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                      <Users2 className="h-3 w-3 text-primary" /> Functional Squad / Team
                    </span>
                    {employee.team && (
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                        {employee.team.code}
                      </span>
                    )}
                  </div>
                  {employee.team ? (
                    <div className="p-2.5 rounded-xl border border-border/40 bg-background/70 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-xs text-foreground">{employee.team.name}</p>
                          {employee.team.description && (
                            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{employee.team.description}</p>
                          )}
                        </div>
                      </div>
                      {employee.team.teamLead && (
                        <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs">
                          <span className="text-[11px] text-muted-foreground">Squad Lead:</span>
                          <span className="font-semibold text-foreground text-xs">
                            {employee.team.teamLead.firstName} {employee.team.teamLead.lastName}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl border border-dashed border-border/60 bg-muted/10 text-center">
                      <p className="text-xs text-muted-foreground italic">No functional squad currently assigned</p>
                    </div>
                  )}
                </div>

                {/* Direct Reports (if any) */}
                {employee.directReports && employee.directReports.length > 0 && (
                  <div className="rounded-xl border border-border/60 bg-card p-3.5 space-y-2.5 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                      <Users2 className="h-3 w-3 text-primary" /> Direct Reports ({employee.directReports.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {employee.directReports.map((report) => (
                        <div
                          key={report.id}
                          onClick={() => onSelectEmployee?.(report as any)}
                          className="p-2 rounded-xl border border-border/40 bg-background/60 hover:border-primary/40 hover:bg-background cursor-pointer transition-all flex items-center justify-between gap-2 group"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                              {report.firstName?.[0]}{report.lastName?.[0]}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-xs truncate group-hover:text-primary transition-colors">{report.firstName} {report.lastName}</p>
                              <span className="font-mono text-[9px] text-muted-foreground">{report.employeeCode}</span>
                            </div>
                          </div>
                          <ChevronRight className="h-3 w-3 text-muted-foreground/50 group-hover:text-primary shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Compact 2x2 Bento Grid for Role Details */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Building className="h-3 w-3 text-primary" /> Department
                    </span>
                    <p className="text-xs font-bold text-foreground truncate">{departmentName}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Briefcase className="h-3 w-3 text-primary" /> Designation
                    </span>
                    <p className="text-xs font-bold text-foreground truncate">{designationName}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-primary" /> Joining Date
                    </span>
                    <p className="text-xs font-bold text-foreground">
                      {new Date(employee.joiningDate).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-primary" /> Employment Type
                    </span>
                    <p className="text-xs font-bold text-foreground">{employee.employmentType || 'FULL_TIME'}</p>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 2: Personal & Family */}
              <TabsContent value="personal" className="m-0 space-y-3.5 focus-visible:outline-none">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Mail className="h-3 w-3 text-primary" /> Work Email
                    </span>
                    <p className="text-xs font-semibold text-foreground truncate">{employee.email}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Phone className="h-3 w-3 text-primary" /> Phone Number
                    </span>
                    <p className="text-xs font-semibold text-foreground truncate">{employee.phone || '—'}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-primary" /> Date of Birth
                    </span>
                    <p className="text-xs font-semibold text-foreground">
                      {employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString() : '—'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <User className="h-3 w-3 text-primary" /> Gender
                    </span>
                    <p className="text-xs font-semibold text-foreground">{employee.gender || '—'}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <Droplets className="h-3 w-3 text-red-500" /> Blood Group
                    </span>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 inline-block">
                      {employee.bloodGroup || '—'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl border border-border/50 bg-background/60 space-y-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1">
                      <HeartHandshake className="h-3 w-3 text-primary" /> Marital Status
                    </span>
                    <p className="text-xs font-semibold text-foreground">{employee.maritalStatus || 'SINGLE'}</p>
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="p-3.5 rounded-xl border border-border/60 bg-card space-y-2.5 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-primary" /> Emergency Contact
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                    <div className="p-2 rounded-lg bg-muted/30 border border-border/40">
                      <span className="text-[10px] text-muted-foreground block">Contact Name</span>
                      <span className="font-semibold text-foreground">{employee.emergencyContactName || '—'}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30 border border-border/40">
                      <span className="text-[10px] text-muted-foreground block">Relationship</span>
                      <span className="font-semibold text-foreground">{employee.emergencyContactRelation || '—'}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30 border border-border/40">
                      <span className="text-[10px] text-muted-foreground block">Phone</span>
                      <span className="font-mono font-semibold text-foreground">{employee.emergencyContactPhone || '—'}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 3: Addresses */}
              <TabsContent value="address" className="m-0 space-y-3.5 focus-visible:outline-none">
                <div className="p-3.5 rounded-xl border border-border/60 bg-card space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-primary" /> Current Residential Address
                    </span>
                    {employee.currentAddress?.line1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(
                          `${employee.currentAddress?.line1}, ${employee.currentAddress?.city}, ${employee.currentAddress?.state} - ${employee.currentAddress?.postalCode}`,
                          'Current address'
                        )}
                        className="h-6 px-2 text-[10px] gap-1 rounded-md text-muted-foreground hover:text-foreground"
                      >
                        <Copy className="h-3 w-3" /> Copy
                      </Button>
                    )}
                  </div>
                  <div className="p-3 rounded-lg bg-background/60 border border-border/40 text-xs text-foreground font-medium leading-relaxed">
                    {employee.currentAddress?.line1 ? (
                      <>
                        <p>{employee.currentAddress.line1}</p>
                        {employee.currentAddress.line2 && <p className="text-muted-foreground">{employee.currentAddress.line2}</p>}
                        <p className="mt-1 font-semibold">
                          {employee.currentAddress.city}, {employee.currentAddress.state} - {employee.currentAddress.postalCode}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{employee.currentAddress.country || 'India'}</p>
                      </>
                    ) : (
                      <span className="text-muted-foreground italic">No current address recorded</span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-border/60 bg-card space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-emerald-500" /> Permanent Address
                    </span>
                    {!employee.permanentAddress?.sameAsCurrent && employee.permanentAddress?.line1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(
                          `${employee.permanentAddress?.line1}, ${employee.permanentAddress?.city}, ${employee.permanentAddress?.state} - ${employee.permanentAddress?.postalCode}`,
                          'Permanent address'
                        )}
                        className="h-6 px-2 text-[10px] gap-1 rounded-md text-muted-foreground hover:text-foreground"
                      >
                        <Copy className="h-3 w-3" /> Copy
                      </Button>
                    )}
                  </div>
                  <div className="p-3 rounded-lg bg-background/60 border border-border/40 text-xs text-foreground font-medium leading-relaxed">
                    {employee.permanentAddress?.sameAsCurrent ? (
                      <p className="text-muted-foreground italic">Identical to current residential address</p>
                    ) : employee.permanentAddress?.line1 ? (
                      <>
                        <p>{employee.permanentAddress.line1}</p>
                        {employee.permanentAddress.line2 && <p className="text-muted-foreground">{employee.permanentAddress.line2}</p>}
                        <p className="mt-1 font-semibold">
                          {employee.permanentAddress.city}, {employee.permanentAddress.state} - {employee.permanentAddress.postalCode}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{employee.permanentAddress.country || 'India'}</p>
                      </>
                    ) : (
                      <span className="text-muted-foreground italic">No permanent address recorded</span>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Tab 4: Statutory & Bank */}
              <TabsContent value="statutory" className="m-0 space-y-3.5 focus-visible:outline-none">
                {/* Government Statutory Numbers */}
                <div className="rounded-xl border border-border/60 bg-card p-3.5 space-y-2.5 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <ShieldCheck className="h-3 w-3 text-emerald-500" /> Indian Statutory IDs
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-background/60 border border-border/40 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Income Tax PAN</span>
                        <span className="font-mono font-bold text-foreground">{employee.pan || '—'}</span>
                      </div>
                      {employee.pan && (
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(employee.pan!, 'PAN')} className="h-6 w-6 p-0">
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      )}
                    </div>

                    <div className="p-2.5 rounded-lg bg-background/60 border border-border/40 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Aadhaar (UIDAI)</span>
                        <span className="font-mono font-bold text-foreground">
                          {employee.aadhaar ? `•••• •••• ${employee.aadhaar.slice(-4)}` : '—'}
                        </span>
                      </div>
                      {employee.aadhaar && (
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(employee.aadhaar!, 'Aadhaar')} className="h-6 w-6 p-0">
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      )}
                    </div>

                    <div className="p-2.5 rounded-lg bg-background/60 border border-border/40 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">EPFO UAN</span>
                        <span className="font-mono font-bold text-foreground">{employee.uan || '—'}</span>
                      </div>
                      {employee.uan && (
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(employee.uan!, 'UAN')} className="h-6 w-6 p-0">
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      )}
                    </div>

                    <div className="p-2.5 rounded-lg bg-background/60 border border-border/40 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">PF Member ID</span>
                        <span className="font-mono font-bold text-foreground">{employee.pfNumber || '—'}</span>
                      </div>
                      {employee.pfNumber && (
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(employee.pfNumber!, 'PF Number')} className="h-6 w-6 p-0">
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      )}
                    </div>

                    <div className="col-span-2 p-2.5 rounded-lg bg-background/60 border border-border/40 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">ESIC Registration Number</span>
                        <span className="font-mono font-bold text-foreground">{employee.esiNumber || '—'}</span>
                      </div>
                      {employee.esiNumber && (
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(employee.esiNumber!, 'ESIC Number')} className="h-6 w-6 p-0">
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Banking Credentials */}
                <div className="rounded-xl border border-border/60 bg-card p-3.5 space-y-2.5 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <CreditCard className="h-3 w-3 text-primary" /> Banking Credentials
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-background/60 border border-border/40">
                      <span className="text-[10px] text-muted-foreground block">Bank Name</span>
                      <span className="font-semibold text-foreground">{employee.bankName || '—'}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-background/60 border border-border/40">
                      <span className="text-[10px] text-muted-foreground block">IFSC Code</span>
                      <span className="font-mono font-semibold text-foreground">{employee.bankIfsc || '—'}</span>
                    </div>
                    <div className="col-span-2 p-2.5 rounded-lg bg-background/60 border border-border/40 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Account Number</span>
                        <span className="font-mono font-bold text-foreground">{employee.bankAccountNumber || '—'}</span>
                      </div>
                      {employee.bankAccountNumber && (
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(employee.bankAccountNumber!, 'Bank Account')} className="h-6 w-6 p-0">
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 5: Documents Vault */}
              <TabsContent value="documents" className="m-0 space-y-3.5 focus-visible:outline-none">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-foreground">Employee Document Vault</span>
                    <p className="text-[11px] text-muted-foreground">Certified KYC, degrees, and employment agreements</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setIsDocModalOpen(true)}
                    className="gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs"
                  >
                    <Upload className="h-3 w-3" /> Upload Document
                  </Button>
                </div>

                {documents.length === 0 ? (
                  <div className="p-8 text-center border border-dashed rounded-xl bg-muted/10 border-border/60">
                    <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                    <p className="text-xs font-medium text-foreground">No documents uploaded yet</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Upload verified attachments to the employee vault.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div key={doc.id} className="p-3 rounded-xl border border-border/60 bg-background/60 hover:bg-background transition-all flex items-center justify-between gap-3 shadow-2xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-xs text-foreground truncate">{doc.title}</span>
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase">
                                {doc.documentType}
                              </span>
                            </div>
                            <span className="text-[11px] text-muted-foreground block truncate">{doc.fileName}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            doc.status === 'VERIFIED'
                              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                              : doc.status === 'REJECTED'
                              ? 'bg-red-500/10 text-red-600 border-red-500/20'
                              : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                          }`}>
                            {doc.status}
                          </span>

                          {doc.status === 'PENDING' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-emerald-600 hover:bg-emerald-500/10 rounded-md"
                              title="Mark Verified"
                              onClick={() => handleVerifyDoc(doc.id, 'VERIFIED')}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10 rounded-md"
                            title="Delete"
                            onClick={() => handleDeleteDoc(doc.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </SheetContent>
      </Sheet>

      {/* Upload Document Modal */}
      <Dialog open={isDocModalOpen} onOpenChange={setIsDocModalOpen}>
        <DialogContent className="max-w-md rounded-2xl border border-border/70 shadow-xl p-0 overflow-hidden bg-card">
          <div className="p-4 px-5 border-b border-border/50 bg-gradient-to-r from-primary/10 via-background to-transparent flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-foreground">Upload Document Attachment</DialogTitle>
              <p className="text-[11px] text-muted-foreground">Store verified certificates in employee record</p>
            </div>
          </div>

          <form onSubmit={handleUploadDoc} className="p-5 space-y-3.5">
            <div className="space-y-1">
              <Label className="text-[11px] font-semibold text-foreground/80">Document Title *</Label>
              <Input
                placeholder="e.g. Aadhaar Card Verification"
                value={newDocData.title}
                onChange={(e) => setNewDocData((p) => ({ ...p, title: e.target.value }))}
                required
                className="h-8.5 text-xs rounded-lg border-border/70"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] font-semibold text-foreground/80">Document Type</Label>
              <Select
                value={newDocData.documentType}
                onValueChange={(val) => setNewDocData((p) => ({ ...p, documentType: val }))}
              >
                <SelectTrigger className="h-8.5 text-xs rounded-lg border-border/70">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="RESUME" className="text-xs">Resume / CV</SelectItem>
                  <SelectItem value="ID_PROOF" className="text-xs">Government ID Proof</SelectItem>
                  <SelectItem value="ADDRESS_PROOF" className="text-xs">Address Proof</SelectItem>
                  <SelectItem value="OFFER_LETTER" className="text-xs">Offer Letter</SelectItem>
                  <SelectItem value="EXPERIENCE_LETTER" className="text-xs">Experience Certificate</SelectItem>
                  <SelectItem value="PAYSLIP" className="text-xs">Previous Payslip</SelectItem>
                  <SelectItem value="EDUCATION" className="text-xs">Degree / Educational</SelectItem>
                  <SelectItem value="OTHER" className="text-xs">Other Document</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] font-semibold text-foreground/80">File Name</Label>
              <Input
                placeholder="e.g. pan_card_verified.pdf"
                value={newDocData.fileName}
                onChange={(e) => setNewDocData((p) => ({ ...p, fileName: e.target.value }))}
                className="h-8.5 text-xs rounded-lg border-border/70"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] font-semibold text-foreground/80">Direct URL / Cloud Storage Path</Label>
              <Input
                placeholder="https://..."
                value={newDocData.fileUrl}
                onChange={(e) => setNewDocData((p) => ({ ...p, fileUrl: e.target.value }))}
                className="h-8.5 text-xs rounded-lg border-border/70"
              />
            </div>

            <DialogFooter className="pt-3 border-t border-border/40 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsDocModalOpen(false)}
                className="h-8 px-3 rounded-lg text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={createDocMutation.isPending}
                className="h-8 px-4 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs"
              >
                {createDocMutation.isPending ? 'Uploading...' : 'Save to Vault'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
