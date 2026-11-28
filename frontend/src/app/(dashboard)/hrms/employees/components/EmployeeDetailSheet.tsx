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
  if (!employee) return null;

  const [activeTab, setActiveTab] = React.useState('employment');
  const [isDocModalOpen, setIsDocModalOpen] = React.useState(false);
  const [newDocData, setNewDocData] = React.useState({
    title: '',
    documentType: 'RESUME',
    fileName: '',
    fileUrl: '',
  });

  const { data: documents = [], refetch: refetchDocs } = useEmployeeDocuments(employee.id);
  const createDocMutation = useCreateEmployeeDocument(employee.id);
  const updateDocStatusMutation = useUpdateEmployeeDocumentStatus(employee.id);
  const deleteDocMutation = useDeleteEmployeeDocument(employee.id);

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

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto p-0 flex flex-col">
          {/* Header Banner */}
          <div className="bg-muted/40 p-6 border-b">
            <SheetHeader className="text-left">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl ring-2 ring-primary/20 shrink-0">
                    {employee.avatar ? (
                      <img src={employee.avatar} alt={employee.firstName} className="h-full w-full rounded-2xl object-cover" />
                    ) : (
                      initials || <User className="h-8 w-8" />
                    )}
                  </div>
                  <div>
                    <SheetTitle className="text-xl font-bold flex items-center gap-2">
                      {employee.firstName} {employee.lastName}
                    </SheetTitle>
                    <SheetDescription className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
                        {employee.employeeCode}
                      </span>
                      <span>•</span>
                      <span className="text-xs font-medium text-foreground">{designationName}</span>
                    </SheetDescription>
                    <div className="flex items-center gap-2 mt-2">
                      <StatusBadge status={employee.status || 'ACTIVE'} />
                      {employee.probationStatus === 'IN_PROBATION' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          PROBATION ({employee.probationPeriodDays || 90} DAYS)
                        </span>
                      )}
                      {employee.workMode && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground border">
                          {employee.workMode}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(employee)} className="gap-1.5">
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </Button>
                </div>
              </div>
            </SheetHeader>
          </div>

          {/* Navigation Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <div className="px-6 border-b bg-background sticky top-0 z-10">
              <TabsList className="bg-transparent h-12 p-0 space-x-4 border-b-0 w-full justify-start overflow-x-auto">
                <TabsTrigger value="employment" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Employment & Team
                </TabsTrigger>
                <TabsTrigger value="personal" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Personal & Family
                </TabsTrigger>
                <TabsTrigger value="address" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Addresses
                </TabsTrigger>
                <TabsTrigger value="statutory" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Bank & Statutory
                </TabsTrigger>
                <TabsTrigger value="documents" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Documents Vault ({documents.length})
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6 flex-1 space-y-6">
              {/* Tab 1: Employment & Team */}
              <TabsContent value="employment" className="m-0 space-y-5">
                {/* Reporting Manager Card */}
                <div className="rounded-xl border p-4 bg-card space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-primary" /> Reporting Manager
                  </span>
                  {employee.manager ? (
                    <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs ring-1 ring-primary/30">
                          {employee.manager.avatar ? (
                            <img src={employee.manager.avatar} alt={employee.manager.firstName} className="h-full w-full rounded-full object-cover" />
                          ) : (
                            `${employee.manager.firstName?.[0]}${employee.manager.lastName?.[0]}`
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-xs text-foreground">
                            {employee.manager.firstName} {employee.manager.lastName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {typeof employee.manager.designation === 'object' ? employee.manager.designation?.name : employee.manager.employeeCode}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-background border">
                        {employee.manager.employeeCode}
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No reporting manager assigned (Top Level Leader)</p>
                  )}
                </div>

                {/* Team Card */}
                <div className="rounded-xl border p-4 bg-card space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Users2 className="h-3.5 w-3.5 text-primary" /> Functional Squad / Team
                  </span>
                  {employee.team ? (
                    <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                      <div>
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                          {employee.team.code}
                        </span>
                        <p className="font-semibold text-xs text-foreground mt-1">{employee.team.name}</p>
                        {employee.team.description && (
                          <p className="text-[11px] text-muted-foreground mt-0.5">{employee.team.description}</p>
                        )}
                      </div>
                      {employee.team.teamLead && (
                        <div className="text-right">
                          <span className="text-[10px] text-muted-foreground block">Squad Lead</span>
                          <span className="text-xs font-medium">{employee.team.teamLead.firstName} {employee.team.teamLead.lastName}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">Not assigned to a functional squad</p>
                  )}
                </div>

                {/* Direct Reports */}
                {employee.directReports && employee.directReports.length > 0 && (
                  <div className="rounded-xl border p-4 bg-card space-y-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Users2 className="h-3.5 w-3.5 text-primary" /> Direct Reports ({employee.directReports.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {employee.directReports.map((report) => (
                        <div
                          key={report.id}
                          onClick={() => onSelectEmployee?.(report as any)}
                          className="p-2.5 rounded-lg border bg-background hover:border-primary/50 cursor-pointer transition flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="h-7 w-7 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                              {report.firstName?.[0]}{report.lastName?.[0]}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-xs truncate">{report.firstName} {report.lastName}</p>
                              <span className="font-mono text-[10px] text-muted-foreground">{report.employeeCode}</span>
                            </div>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Role & Timeline Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Department</span>
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Building className="h-3.5 w-3.5 text-primary" /> {departmentName}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Designation</span>
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-primary" /> {designationName}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Joining Date</span>
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      {new Date(employee.joiningDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Employment Type</span>
                    <span className="text-xs font-semibold text-foreground">
                      {employee.employmentType || 'FULL_TIME'}
                    </span>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 2: Personal & Family */}
              <TabsContent value="personal" className="m-0 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Work Email</span>
                    <span className="text-xs font-semibold flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-muted-foreground" /> {employee.email}</span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Phone Number</span>
                    <span className="text-xs font-semibold flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-muted-foreground" /> {employee.phone || '—'}</span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Date of Birth</span>
                    <span className="text-xs font-semibold">{employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString() : '—'}</span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Gender</span>
                    <span className="text-xs font-semibold">{employee.gender || '—'}</span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Blood Group</span>
                    <span className="text-xs font-semibold font-mono text-red-500">{employee.bloodGroup || '—'}</span>
                  </div>
                  <div className="p-3 rounded-lg border bg-card">
                    <span className="text-[11px] text-muted-foreground block mb-0.5">Marital Status</span>
                    <span className="text-xs font-semibold">{employee.maritalStatus || 'SINGLE'}</span>
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="p-4 rounded-xl border bg-card space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" /> Emergency Contact
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Contact Person</span>
                      <span className="font-semibold">{employee.emergencyContactName || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Relationship</span>
                      <span className="font-semibold">{employee.emergencyContactRelation || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Phone</span>
                      <span className="font-mono font-semibold">{employee.emergencyContactPhone || '—'}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 3: Addresses */}
              <TabsContent value="address" className="m-0 space-y-4">
                <div className="p-4 rounded-xl border bg-card space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" /> Current Residential Address
                  </span>
                  <p className="text-xs text-foreground font-medium">
                    {employee.currentAddress?.line1 ? (
                      <>
                        {employee.currentAddress.line1}
                        {employee.currentAddress.line2 ? `, ${employee.currentAddress.line2}` : ''}<br />
                        {employee.currentAddress.city}, {employee.currentAddress.state} - {employee.currentAddress.postalCode}<br />
                        {employee.currentAddress.country || 'India'}
                      </>
                    ) : (
                      <span className="text-muted-foreground italic">No current address recorded</span>
                    )}
                  </p>
                </div>

                <div className="p-4 rounded-xl border bg-card space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" /> Permanent Address
                  </span>
                  <p className="text-xs text-foreground font-medium">
                    {employee.permanentAddress?.sameAsCurrent ? (
                      <span className="text-muted-foreground italic">Same as current residential address</span>
                    ) : employee.permanentAddress?.line1 ? (
                      <>
                        {employee.permanentAddress.line1}
                        {employee.permanentAddress.line2 ? `, ${employee.permanentAddress.line2}` : ''}<br />
                        {employee.permanentAddress.city}, {employee.permanentAddress.state} - {employee.permanentAddress.postalCode}<br />
                        {employee.permanentAddress.country || 'India'}
                      </>
                    ) : (
                      <span className="text-muted-foreground italic">No permanent address recorded</span>
                    )}
                  </p>
                </div>
              </TabsContent>

              {/* Tab 4: Statutory & Bank */}
              <TabsContent value="statutory" className="m-0 space-y-4">
                <div className="rounded-xl border p-4 bg-card space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-primary" /> Banking Credentials
                  </span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Bank Name</span>
                      <span className="font-semibold">{employee.bankName || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">IFSC Code</span>
                      <span className="font-mono font-semibold">{employee.bankIfsc || '—'}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-muted-foreground block">Account Number</span>
                      <span className="font-mono font-semibold">{employee.bankAccountNumber || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border p-4 bg-card space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Statutory Numbers
                  </span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Income Tax PAN</span>
                      <span className="font-mono font-semibold">{employee.pan || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Aadhaar (UIDAI)</span>
                      <span className="font-mono font-semibold">{employee.aadhaar ? `•••• •••• ${employee.aadhaar.slice(-4)}` : '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">EPFO Universal Account Number (UAN)</span>
                      <span className="font-mono font-semibold">{employee.uan || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">PF Member ID</span>
                      <span className="font-mono font-semibold">{employee.pfNumber || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">ESIC Number</span>
                      <span className="font-mono font-semibold">{employee.esiNumber || '—'}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 5: Documents Vault */}
              <TabsContent value="documents" className="m-0 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Employee Attachments</span>
                  <Button size="sm" onClick={() => setIsDocModalOpen(true)} className="gap-1.5 h-7 text-xs">
                    <Upload className="h-3.5 w-3.5" /> Upload Document
                  </Button>
                </div>

                {documents.length === 0 ? (
                  <div className="p-8 text-center border rounded-xl bg-card/40 border-dashed">
                    <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                    <p className="text-xs text-muted-foreground">No documents uploaded yet in employee vault.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div key={doc.id} className="p-3 rounded-xl border bg-card flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5" />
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

                        <div className="flex items-center gap-2 shrink-0">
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
                              className="h-7 w-7 p-0 text-emerald-600 hover:bg-emerald-50"
                              title="Mark Verified"
                              onClick={() => handleVerifyDoc(doc.id, 'VERIFIED')}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" /> Attach Employee Document
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUploadDoc} className="space-y-3 py-2">
            <div className="space-y-1">
              <Label>Document Title *</Label>
              <Input
                placeholder="e.g. Aadhaar Card Front & Back"
                value={newDocData.title}
                onChange={(e) => setNewDocData((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Document Type *</Label>
              <Select
                value={newDocData.documentType}
                onValueChange={(val) => setNewDocData((p) => ({ ...p, documentType: val }))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="AADHAAR">Aadhaar Card</SelectItem>
                  <SelectItem value="PAN">PAN Card</SelectItem>
                  <SelectItem value="RESUME">Resume / CV</SelectItem>
                  <SelectItem value="OFFER_LETTER">Signed Offer Letter</SelectItem>
                  <SelectItem value="EXPERIENCE_LETTER">Relieving / Experience Certificate</SelectItem>
                  <SelectItem value="EDUCATION_CERTIFICATE">Degree / Marks Card</SelectItem>
                  <SelectItem value="OTHER">Other Proof</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>File Name</Label>
              <Input
                placeholder="e.g. aadhaar_verified.pdf"
                value={newDocData.fileName}
                onChange={(e) => setNewDocData((p) => ({ ...p, fileName: e.target.value }))}
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsDocModalOpen(false)}>Cancel</Button>
              <Button type="submit">Upload Document</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
