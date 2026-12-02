'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomDateCalendar } from '@/components/custom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { EmployeeItem } from '@/types/modules.types';
import {
  useDepartments,
  useDesignations,
  useTeams,
  useEmployees,
} from '@/queries/hrms.queries';
import {
  User,
  Building,
  Briefcase,
  Users2,
  MapPin,
  CreditCard,
  ShieldCheck,
  Calendar,
  Phone,
  Mail,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Check,
} from 'lucide-react';

interface EmployeeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: EmployeeItem | null;
  onSubmit: (data: Partial<EmployeeItem>) => Promise<void>;
  isLoading?: boolean;
}

export function EmployeeFormDialog({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  isLoading,
}: EmployeeFormDialogProps) {
  const isEdit = !!initialData;
  const [activeTab, setActiveTab] = React.useState('employment');

  const { data: departments = [] } = useDepartments();
  const { data: designations = [] } = useDesignations();
  const { data: teams = [] } = useTeams();
  const { data: employeesData } = useEmployees({ limit: 100 });
  const allEmployees = employeesData?.data || [];

  const [formData, setFormData] = React.useState<Partial<EmployeeItem>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    avatar: '',
    employeeCode: '',
    gender: 'MALE',
    dateOfBirth: '',
    bloodGroup: 'O+',
    maritalStatus: 'SINGLE',
    joiningDate: new Date().toISOString().split('T')[0],
    confirmationDate: '',
    departmentId: '',
    designationId: '',
    teamId: '',
    managerId: '',
    workMode: 'ONSITE',
    employmentType: 'FULL_TIME',
    probationPeriodDays: 90,
    probationStatus: 'CONFIRMED',
    noticePeriodDays: 30,
    status: 'ACTIVE',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
    currentAddress: { line1: '', line2: '', city: 'Bengaluru', state: 'Karnataka', postalCode: '560001', country: 'India' },
    permanentAddress: { sameAsCurrent: true, line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' },
    pan: '',
    aadhaar: '',
    uan: '',
    pfNumber: '',
    esiNumber: '',
    bankName: '',
    bankAccountNumber: '',
    bankIfsc: '',
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        avatar: initialData.avatar || '',
        employeeCode: initialData.employeeCode || '',
        gender: initialData.gender || 'MALE',
        dateOfBirth: initialData.dateOfBirth ? initialData.dateOfBirth.split('T')[0] : '',
        bloodGroup: initialData.bloodGroup || 'O+',
        maritalStatus: initialData.maritalStatus || 'SINGLE',
        joiningDate: initialData.joiningDate ? initialData.joiningDate.split('T')[0] : '',
        confirmationDate: initialData.confirmationDate ? initialData.confirmationDate.split('T')[0] : '',
        departmentId: typeof initialData.department === 'object' ? initialData.department?.id : initialData.departmentId || '',
        designationId: typeof initialData.designation === 'object' ? initialData.designation?.id : initialData.designationId || '',
        teamId: initialData.teamId || '',
        managerId: initialData.managerId || '',
        workMode: initialData.workMode || 'ONSITE',
        employmentType: initialData.employmentType || 'FULL_TIME',
        probationPeriodDays: initialData.probationPeriodDays || 90,
        probationStatus: initialData.probationStatus || 'CONFIRMED',
        noticePeriodDays: initialData.noticePeriodDays || 30,
        status: initialData.status || 'ACTIVE',
        emergencyContactName: initialData.emergencyContactName || '',
        emergencyContactPhone: initialData.emergencyContactPhone || '',
        emergencyContactRelation: initialData.emergencyContactRelation || '',
        currentAddress: initialData.currentAddress || { line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' },
        permanentAddress: initialData.permanentAddress || { sameAsCurrent: true, line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' },
        pan: initialData.pan || '',
        aadhaar: initialData.aadhaar || '',
        uan: initialData.uan || '',
        pfNumber: initialData.pfNumber || '',
        esiNumber: initialData.esiNumber || '',
        bankName: initialData.bankName || '',
        bankAccountNumber: initialData.bankAccountNumber || '',
        bankIfsc: initialData.bankIfsc || '',
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        avatar: '',
        employeeCode: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
        gender: 'MALE',
        dateOfBirth: '',
        bloodGroup: 'O+',
        maritalStatus: 'SINGLE',
        joiningDate: new Date().toISOString().split('T')[0],
        confirmationDate: '',
        departmentId: departments[0]?.id || '',
        designationId: designations[0]?.id || '',
        teamId: '',
        managerId: '',
        workMode: 'ONSITE',
        employmentType: 'FULL_TIME',
        probationPeriodDays: 90,
        probationStatus: 'CONFIRMED',
        noticePeriodDays: 30,
        status: 'ACTIVE',
        emergencyContactName: '',
        emergencyContactPhone: '',
        emergencyContactRelation: '',
        currentAddress: { line1: '', line2: '', city: 'Bengaluru', state: 'Karnataka', postalCode: '560001', country: 'India' },
        permanentAddress: { sameAsCurrent: true, line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' },
        pan: '',
        aadhaar: '',
        uan: '',
        pfNumber: '',
        esiNumber: '',
        bankName: '',
        bankAccountNumber: '',
        bankIfsc: '',
      });
    }
    setActiveTab('employment');
  }, [initialData, departments, designations, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...formData,
      employeeCode: formData.employeeCode?.trim().toUpperCase(),
      firstName: formData.firstName?.trim(),
      lastName: formData.lastName?.trim(),
      email: formData.email?.trim().toLowerCase(),
      phone: formData.phone?.trim() || undefined,
      avatar: formData.avatar?.trim() || undefined,
      pan: formData.pan?.trim().toUpperCase() || undefined,
      aadhaar: formData.aadhaar?.trim() || undefined,
      uan: formData.uan?.trim() || undefined,
      pfNumber: formData.pfNumber?.trim() || undefined,
      esiNumber: formData.esiNumber?.trim() || undefined,
      bankAccountNumber: formData.bankAccountNumber?.trim() || undefined,
      bankIfsc: formData.bankIfsc?.trim().toUpperCase() || undefined,
      bankName: formData.bankName?.trim() || undefined,
      departmentId: formData.departmentId || undefined,
      designationId: formData.designationId || undefined,
      teamId: formData.teamId || undefined,
      managerId: formData.managerId || undefined,
    });
  };

  const candidateManagerOptions = allEmployees.filter(
    (emp) => !initialData || emp.id !== initialData.id
  );

  const tabList = [
    { id: 'employment', label: 'Role & Team', icon: Briefcase },
    { id: 'personal', label: 'Personal', icon: User },
    { id: 'address', label: 'Address', icon: MapPin },
    { id: 'statutory', label: 'Statutory & Bank', icon: ShieldCheck },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-hidden p-0 rounded-2xl border border-border/70 shadow-xl bg-card flex flex-col">
        {/* Compact Modern Header with safe right padding for close button */}
        <div className="p-4 px-6 pr-14 border-b border-border/50 bg-gradient-to-r from-primary/10 via-background to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center ring-1 ring-primary/25 shrink-0 shadow-2xs">
              <User className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-foreground tracking-tight">
                {isEdit ? 'Edit Employee Profile' : 'Add New Enterprise Employee'}
              </DialogTitle>
              <DialogDescription className="text-[11px] text-muted-foreground mt-0.5">
                {isEdit
                  ? `Updating record for ${initialData?.firstName} ${initialData?.lastName} (${initialData?.employeeCode})`
                  : 'Configure reporting structure, team allocation, personal record, and statutory data'}
              </DialogDescription>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          {/* Segmented High-Contrast Pill Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
            <div className="px-5 pt-3 pb-2 border-b border-border/40 bg-muted/20">
              <TabsList className="bg-muted/80 p-1.5 rounded-xl h-10 w-full grid grid-cols-4 gap-1.5 border border-border/50 shadow-inner">
                {tabList.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className={cn(
                        "rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 h-7 px-2 truncate cursor-pointer",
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

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Tab 1: Role & Team */}
              <TabsContent value="employment" className="m-0 space-y-3.5 focus-visible:outline-none">
                {/* Identity & Basic Info Card */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <User className="h-3 w-3 text-primary" /> Identity & Code
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="emp-code" className="text-[11px] font-semibold text-foreground/80">Employee Code *</Label>
                      <Input
                        id="emp-code"
                        value={formData.employeeCode}
                        onChange={(e) => setFormData((p) => ({ ...p, employeeCode: e.target.value.toUpperCase() }))}
                        required
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="emp-avatar" className="text-[11px] font-semibold text-foreground/80">Avatar URL</Label>
                      <Input
                        id="emp-avatar"
                        placeholder="https://..."
                        value={formData.avatar || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, avatar: e.target.value }))}
                        className="text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="first-name" className="text-[11px] font-semibold text-foreground/80">First Name *</Label>
                      <Input
                        id="first-name"
                        value={formData.firstName}
                        onChange={(e) => setFormData((p) => ({ ...p, firstName: e.target.value }))}
                        required
                        className="text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="last-name" className="text-[11px] font-semibold text-foreground/80">Last Name *</Label>
                      <Input
                        id="last-name"
                        value={formData.lastName}
                        onChange={(e) => setFormData((p) => ({ ...p, lastName: e.target.value }))}
                        required
                        className="text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="emp-email" className="text-[11px] font-semibold text-foreground/80">Corporate Email *</Label>
                      <Input
                        id="emp-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                        required
                        className="text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="emp-phone" className="text-[11px] font-semibold text-foreground/80">Phone Number</Label>
                      <Input
                        id="emp-phone"
                        placeholder="+91 98000 00000"
                        value={formData.phone || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                        className="text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                  </div>
                </div>

                {/* Organization & Hierarchy Card */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <Building className="h-3 w-3 text-primary" /> Placement & Hierarchy
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Department *</Label>
                      <Select
                        value={formData.departmentId || 'none'}
                        onValueChange={(val) => setFormData((p) => ({ ...p, departmentId: val === 'none' ? '' : val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70">
                          <SelectValue placeholder="Select Department" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="none">Select Department</SelectItem>
                          {departments.map((d) => (
                            <SelectItem key={d.id} value={d.id} className="text-xs">{d.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Designation *</Label>
                      <Select
                        value={formData.designationId || 'none'}
                        onValueChange={(val) => setFormData((p) => ({ ...p, designationId: val === 'none' ? '' : val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70">
                          <SelectValue placeholder="Select Designation" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="none">Select Designation</SelectItem>
                          {designations.map((d) => (
                            <SelectItem key={d.id} value={d.id} className="text-xs">{d.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Reporting Manager</Label>
                      <Select
                        value={formData.managerId || 'none'}
                        onValueChange={(val) => setFormData((p) => ({ ...p, managerId: val === 'none' ? '' : val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70">
                          <SelectValue placeholder="Select Manager" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="none" className="text-xs">No Manager (Executive Leadership)</SelectItem>
                          {candidateManagerOptions.map((mgr) => (
                            <SelectItem key={mgr.id} value={mgr.id} className="text-xs">
                              {mgr.firstName} {mgr.lastName} ({mgr.employeeCode})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Functional Squad / Team</Label>
                      <Select
                        value={formData.teamId || 'none'}
                        onValueChange={(val) => setFormData((p) => ({ ...p, teamId: val === 'none' ? '' : val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70">
                          <SelectValue placeholder="Select Squad" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="none" className="text-xs">No Team Assigned</SelectItem>
                          {teams.map((t) => (
                            <SelectItem key={t.id} value={t.id} className="text-xs">
                              {t.name} ({t.code})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Terms Card */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <Calendar className="h-3 w-3 text-primary" /> Employment Terms
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Work Mode</Label>
                      <Select
                        value={formData.workMode || 'ONSITE'}
                        onValueChange={(val: any) => setFormData((p) => ({ ...p, workMode: val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="ONSITE" className="text-xs">On-Site</SelectItem>
                          <SelectItem value="HYBRID" className="text-xs">Hybrid</SelectItem>
                          <SelectItem value="REMOTE" className="text-xs">Remote</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Employment Type</Label>
                      <Select
                        value={formData.employmentType || 'FULL_TIME'}
                        onValueChange={(val: any) => setFormData((p) => ({ ...p, employmentType: val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="FULL_TIME" className="text-xs">Full-Time</SelectItem>
                          <SelectItem value="PART_TIME" className="text-xs">Part-Time</SelectItem>
                          <SelectItem value="CONTRACT" className="text-xs">Contract</SelectItem>
                          <SelectItem value="INTERN" className="text-xs">Intern</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Joining Date *</Label>
                      <CustomDateCalendar
                        value={formData.joiningDate}
                        onChange={(d) => {
                          if (d instanceof Date) {
                            const yyyy = d.getFullYear();
                            const mm = String(d.getMonth() + 1).padStart(2, '0');
                            const dd = String(d.getDate()).padStart(2, '0');
                            setFormData((p) => ({ ...p, joiningDate: `${yyyy}-${mm}-${dd}` }));
                          } else {
                            setFormData((p) => ({ ...p, joiningDate: '' }));
                          }
                        }}
                        placeholder="Select joining date"
                        className="h-8.5 rounded-lg text-xs border-border/70"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 2: Personal Record */}
              <TabsContent value="personal" className="m-0 space-y-3.5 focus-visible:outline-none">
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <User className="h-3 w-3 text-primary" /> Personal Demographics
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Date of Birth</Label>
                      <CustomDateCalendar
                        value={formData.dateOfBirth || ''}
                        onChange={(d) => {
                          if (d instanceof Date) {
                            const yyyy = d.getFullYear();
                            const mm = String(d.getMonth() + 1).padStart(2, '0');
                            const dd = String(d.getDate()).padStart(2, '0');
                            setFormData((p) => ({ ...p, dateOfBirth: `${yyyy}-${mm}-${dd}` }));
                          } else {
                            setFormData((p) => ({ ...p, dateOfBirth: '' }));
                          }
                        }}
                        placeholder="Select date of birth"
                        className="h-8.5 rounded-lg text-xs border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Gender</Label>
                      <Select
                        value={formData.gender || 'MALE'}
                        onValueChange={(val: any) => setFormData((p) => ({ ...p, gender: val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="MALE" className="text-xs">Male</SelectItem>
                          <SelectItem value="FEMALE" className="text-xs">Female</SelectItem>
                          <SelectItem value="OTHER" className="text-xs">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Blood Group</Label>
                      <Select
                        value={formData.bloodGroup || 'O+'}
                        onValueChange={(val: any) => setFormData((p) => ({ ...p, bloodGroup: val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                            <SelectItem key={bg} value={bg} className="text-xs">{bg}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Marital Status</Label>
                      <Select
                        value={formData.maritalStatus || 'SINGLE'}
                        onValueChange={(val: any) => setFormData((p) => ({ ...p, maritalStatus: val }))}
                      >
                        <SelectTrigger className="h-8.5 rounded-lg text-xs border-border/70"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="SINGLE" className="text-xs">Single</SelectItem>
                          <SelectItem value="MARRIED" className="text-xs">Married</SelectItem>
                          <SelectItem value="DIVORCED" className="text-xs">Divorced</SelectItem>
                          <SelectItem value="WIDOWED" className="text-xs">Widowed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Probation Period (Days)</Label>
                      <Input
                        type="number"
                        value={formData.probationPeriodDays || 90}
                        onChange={(e) => setFormData((p) => ({ ...p, probationPeriodDays: Number(e.target.value) }))}
                        className="h-8.5 rounded-lg text-xs border-border/70"
                      />
                    </div>
                  </div>
                </div>

                {/* Emergency Contact Card */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-primary" /> Emergency Contact
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Contact Name</Label>
                      <Input
                        placeholder="e.g. Priya Sharma"
                        value={formData.emergencyContactName || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, emergencyContactName: e.target.value }))}
                        className="h-8.5 rounded-lg text-xs border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Relationship</Label>
                      <Input
                        placeholder="e.g. Spouse / Parent"
                        value={formData.emergencyContactRelation || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, emergencyContactRelation: e.target.value }))}
                        className="h-8.5 rounded-lg text-xs border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-foreground/80">Emergency Phone</Label>
                      <Input
                        placeholder="+91 98765 43210"
                        value={formData.emergencyContactPhone || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, emergencyContactPhone: e.target.value }))}
                        className="h-8.5 rounded-lg text-xs border-border/70"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 3: Addresses */}
              <TabsContent value="address" className="m-0 space-y-3.5 focus-visible:outline-none">
                {/* Current Address */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-primary" /> Current Residential Address
                  </span>
                  <Input
                    placeholder="Address Line 1 (Flat, House No., Building)"
                    value={formData.currentAddress?.line1 || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, line1: e.target.value } }))}
                    className="h-8.5 rounded-lg text-xs border-border/70"
                  />
                  <Input
                    placeholder="Address Line 2 (Street, Area, Landmark)"
                    value={formData.currentAddress?.line2 || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, line2: e.target.value } }))}
                    className="h-8.5 rounded-lg text-xs border-border/70"
                  />
                  <div className="grid grid-cols-3 gap-2.5">
                    <Input
                      placeholder="City"
                      value={formData.currentAddress?.city || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, city: e.target.value } }))}
                      className="h-8.5 rounded-lg text-xs border-border/70"
                    />
                    <Input
                      placeholder="State"
                      value={formData.currentAddress?.state || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, state: e.target.value } }))}
                      className="h-8.5 rounded-lg text-xs border-border/70"
                    />
                    <Input
                      placeholder="Postal Code"
                      value={formData.currentAddress?.postalCode || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, postalCode: e.target.value } }))}
                      className="h-8.5 rounded-lg text-xs border-border/70"
                    />
                  </div>
                </div>

                {/* Permanent Address */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-emerald-500" /> Permanent Address
                    </span>
                    <label className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.permanentAddress?.sameAsCurrent || false}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData((p) => ({
                            ...p,
                            permanentAddress: checked
                              ? { ...p.currentAddress, sameAsCurrent: true }
                              : { sameAsCurrent: false, line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' },
                          }));
                        }}
                        className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                      />
                      Same as Current
                    </label>
                  </div>

                  {!formData.permanentAddress?.sameAsCurrent && (
                    <>
                      <Input
                        placeholder="Address Line 1"
                        value={formData.permanentAddress?.line1 || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, line1: e.target.value } }))}
                        className="h-8.5 rounded-lg text-xs border-border/70"
                      />
                      <div className="grid grid-cols-3 gap-2.5">
                        <Input
                          placeholder="City"
                          value={formData.permanentAddress?.city || ''}
                          onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, city: e.target.value } }))}
                          className="h-8.5 rounded-lg text-xs border-border/70"
                        />
                        <Input
                          placeholder="State"
                          value={formData.permanentAddress?.state || ''}
                          onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, state: e.target.value } }))}
                          className="h-8.5 rounded-lg text-xs border-border/70"
                        />
                        <Input
                          placeholder="Postal Code"
                          value={formData.permanentAddress?.postalCode || ''}
                          onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, postalCode: e.target.value } }))}
                          className="h-8.5 rounded-lg text-xs border-border/70"
                        />
                      </div>
                    </>
                  )}
                </div>
              </TabsContent>

              {/* Tab 4: Statutory & Banking */}
              <TabsContent value="statutory" className="m-0 space-y-3.5 focus-visible:outline-none">
                {/* Statutory Numbers Card */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <ShieldCheck className="h-3 w-3 text-emerald-500" /> Government & Tax IDs
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pan" className="text-[11px] font-semibold text-foreground/80">Income Tax PAN</Label>
                      <Input
                        id="pan"
                        placeholder="ABCDE1234F"
                        value={formData.pan || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, pan: e.target.value.toUpperCase() }))}
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70 uppercase"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="aadhaar" className="text-[11px] font-semibold text-foreground/80">Aadhaar (12 Digits)</Label>
                      <Input
                        id="aadhaar"
                        placeholder="1234 5678 9012"
                        value={formData.aadhaar || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, aadhaar: e.target.value.replace(/\D/g, '').slice(0, 12) }))}
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="uan" className="text-[11px] font-semibold text-foreground/80">EPFO UAN</Label>
                      <Input
                        id="uan"
                        placeholder="100987654321"
                        value={formData.uan || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, uan: e.target.value }))}
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pf" className="text-[11px] font-semibold text-foreground/80">PF Member ID</Label>
                      <Input
                        id="pf"
                        placeholder="MH/BAN/0012345"
                        value={formData.pfNumber || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, pfNumber: e.target.value }))}
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="esi" className="text-[11px] font-semibold text-foreground/80">ESIC Number</Label>
                      <Input
                        id="esi"
                        placeholder="3100012345"
                        value={formData.esiNumber || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, esiNumber: e.target.value }))}
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                  </div>
                </div>

                {/* Banking Credentials Card */}
                <div className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
                    <CreditCard className="h-3 w-3 text-primary" /> Banking Credentials
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="bank" className="text-[11px] font-semibold text-foreground/80">Bank Name</Label>
                      <Input
                        id="bank"
                        placeholder="HDFC Bank"
                        value={formData.bankName || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, bankName: e.target.value }))}
                        className="text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="acc" className="text-[11px] font-semibold text-foreground/80">Account Number</Label>
                      <Input
                        id="acc"
                        placeholder="50100234567890"
                        value={formData.bankAccountNumber || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, bankAccountNumber: e.target.value }))}
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="ifsc" className="text-[11px] font-semibold text-foreground/80">IFSC Code</Label>
                      <Input
                        id="ifsc"
                        placeholder="HDFC0000123"
                        value={formData.bankIfsc || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, bankIfsc: e.target.value.toUpperCase() }))}
                        className="font-mono text-xs h-8.5 rounded-lg border-border/70 uppercase"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          {/* Compact Modern Footer */}
          <DialogFooter className="p-3 px-5 border-t border-border/50 bg-muted/20 flex flex-row items-center justify-between gap-3 sm:justify-between">
            <div className="text-[11px] text-muted-foreground hidden sm:flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>All changes automatically verified</span>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="h-8 px-3 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isLoading}
                className="h-8 px-4 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs flex items-center gap-1.5"
              >
                {isLoading ? (
                  <>
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{isEdit ? 'Save Changes' : 'Create Employee'}</span>
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
