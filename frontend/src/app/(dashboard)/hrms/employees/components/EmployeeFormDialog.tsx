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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
        departmentId: initialData.departmentId || (typeof initialData.department === 'object' ? (initialData.department as any)?.id : '') || '',
        designationId: initialData.designationId || (typeof initialData.designation === 'object' ? (initialData.designation as any)?.id : '') || '',
        teamId: initialData.teamId || initialData.team?.id || '',
        managerId: initialData.managerId || initialData.manager?.id || '',
        workMode: initialData.workMode || 'ONSITE',
        employmentType: initialData.employmentType || 'FULL_TIME',
        probationPeriodDays: initialData.probationPeriodDays ?? 90,
        probationStatus: initialData.probationStatus || 'CONFIRMED',
        noticePeriodDays: initialData.noticePeriodDays ?? 30,
        status: initialData.status || 'ACTIVE',
        emergencyContactName: initialData.emergencyContactName || '',
        emergencyContactPhone: initialData.emergencyContactPhone || '',
        emergencyContactRelation: initialData.emergencyContactRelation || '',
        currentAddress: initialData.currentAddress || { line1: '', line2: '', city: 'Bengaluru', state: 'Karnataka', postalCode: '560001', country: 'India' },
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            {isEdit ? 'Edit Employee Profile' : 'Add New Enterprise Employee'}
          </DialogTitle>
          <DialogDescription>
            Configure reporting line, team allocation, personal record, and statutory compensation.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="px-6 border-b bg-muted/20">
              <TabsList className="bg-transparent h-11 p-0 space-x-4 border-b-0 w-full justify-start">
                <TabsTrigger value="employment" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Role & Reporting
                </TabsTrigger>
                <TabsTrigger value="personal" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Personal Record
                </TabsTrigger>
                <TabsTrigger value="address" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Address Details
                </TabsTrigger>
                <TabsTrigger value="statutory" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 h-full text-xs">
                  Statutory & Banking
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6 space-y-4">
              {/* Tab 1: Role & Reporting */}
              <TabsContent value="employment" className="m-0 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-code">Employee Code *</Label>
                    <Input
                      id="emp-code"
                      value={formData.employeeCode}
                      onChange={(e) => setFormData((p) => ({ ...p, employeeCode: e.target.value.toUpperCase() }))}
                      required
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-avatar">Avatar URL</Label>
                    <Input
                      id="emp-avatar"
                      placeholder="https://..."
                      value={formData.avatar || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, avatar: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="first-name">First Name *</Label>
                    <Input
                      id="first-name"
                      value={formData.firstName}
                      onChange={(e) => setFormData((p) => ({ ...p, firstName: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="last-name">Last Name *</Label>
                    <Input
                      id="last-name"
                      value={formData.lastName}
                      onChange={(e) => setFormData((p) => ({ ...p, lastName: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-email">Corporate Email *</Label>
                    <Input
                      id="emp-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-phone">Phone Number</Label>
                    <Input
                      id="emp-phone"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Department *</Label>
                    <Select
                      value={formData.departmentId || 'none'}
                      onValueChange={(val) => setFormData((p) => ({ ...p, departmentId: val === 'none' ? '' : val }))}
                    >
                      <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Select Department</SelectItem>
                        {departments.map((d) => (
                          <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Designation *</Label>
                    <Select
                      value={formData.designationId || 'none'}
                      onValueChange={(val) => setFormData((p) => ({ ...p, designationId: val === 'none' ? '' : val }))}
                    >
                      <SelectTrigger><SelectValue placeholder="Select Designation" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Select Designation</SelectItem>
                        {designations.map((d) => (
                          <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Reporting Manager</Label>
                    <Select
                      value={formData.managerId || 'none'}
                      onValueChange={(val) => setFormData((p) => ({ ...p, managerId: val === 'none' ? '' : val }))}
                    >
                      <SelectTrigger><SelectValue placeholder="Select Reporting Manager" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Manager (Executive Leadership)</SelectItem>
                        {candidateManagerOptions.map((mgr) => (
                          <SelectItem key={mgr.id} value={mgr.id}>
                            {mgr.firstName} {mgr.lastName} ({mgr.employeeCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Functional Squad / Team</Label>
                    <Select
                      value={formData.teamId || 'none'}
                      onValueChange={(val) => setFormData((p) => ({ ...p, teamId: val === 'none' ? '' : val }))}
                    >
                      <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Team Assigned</SelectItem>
                        {teams.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name} ({t.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label>Work Mode</Label>
                    <Select
                      value={formData.workMode || 'ONSITE'}
                      onValueChange={(val: any) => setFormData((p) => ({ ...p, workMode: val }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ONSITE">On-Site</SelectItem>
                        <SelectItem value="HYBRID">Hybrid</SelectItem>
                        <SelectItem value="REMOTE">Remote</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Employment Type</Label>
                    <Select
                      value={formData.employmentType || 'FULL_TIME'}
                      onValueChange={(val: any) => setFormData((p) => ({ ...p, employmentType: val }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FULL_TIME">Full-Time</SelectItem>
                        <SelectItem value="PART_TIME">Part-Time</SelectItem>
                        <SelectItem value="CONTRACT">Contract</SelectItem>
                        <SelectItem value="INTERN">Intern</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Joining Date *</Label>
                    <Input
                      type="date"
                      value={formData.joiningDate}
                      onChange={(e) => setFormData((p) => ({ ...p, joiningDate: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              </TabsContent>

              {/* Tab 2: Personal Record */}
              <TabsContent value="personal" className="m-0 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label>Date of Birth</Label>
                    <Input
                      type="date"
                      value={formData.dateOfBirth || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, dateOfBirth: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Gender</Label>
                    <Select
                      value={formData.gender || 'MALE'}
                      onValueChange={(val: any) => setFormData((p) => ({ ...p, gender: val }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MALE">Male</SelectItem>
                        <SelectItem value="FEMALE">Female</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Blood Group</Label>
                    <Select
                      value={formData.bloodGroup || 'O+'}
                      onValueChange={(val) => setFormData((p) => ({ ...p, bloodGroup: val }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                          <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" /> Emergency Contact
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label>Contact Name</Label>
                      <Input
                        placeholder="e.g. Priya Sharma"
                        value={formData.emergencyContactName || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, emergencyContactName: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Relationship</Label>
                      <Input
                        placeholder="e.g. Spouse / Parent"
                        value={formData.emergencyContactRelation || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, emergencyContactRelation: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Emergency Phone</Label>
                      <Input
                        placeholder="+91 9876543210"
                        value={formData.emergencyContactPhone || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, emergencyContactPhone: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 3: Addresses */}
              <TabsContent value="address" className="m-0 space-y-4">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" /> Current Address
                  </span>
                  <Input
                    placeholder="Address Line 1 (Street, Flat / Door No.)"
                    value={formData.currentAddress?.line1 || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, line1: e.target.value } }))}
                  />
                  <Input
                    placeholder="Address Line 2 (Area, Landmark)"
                    value={formData.currentAddress?.line2 || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, line2: e.target.value } }))}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      placeholder="City"
                      value={formData.currentAddress?.city || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, city: e.target.value } }))}
                    />
                    <Input
                      placeholder="State"
                      value={formData.currentAddress?.state || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, state: e.target.value } }))}
                    />
                    <Input
                      placeholder="Postal Code"
                      value={formData.currentAddress?.postalCode || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, currentAddress: { ...p.currentAddress, postalCode: e.target.value } }))}
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" /> Permanent Address
                  </span>
                  <Input
                    placeholder="Address Line 1"
                    value={formData.permanentAddress?.line1 || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, line1: e.target.value } }))}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      placeholder="City"
                      value={formData.permanentAddress?.city || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, city: e.target.value } }))}
                    />
                    <Input
                      placeholder="State"
                      value={formData.permanentAddress?.state || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, state: e.target.value } }))}
                    />
                    <Input
                      placeholder="Postal Code"
                      value={formData.permanentAddress?.postalCode || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, permanentAddress: { ...p.permanentAddress, postalCode: e.target.value } }))}
                    />
                  </div>
                </div>
              </TabsContent>

              {/* Tab 4: Statutory & Banking */}
              <TabsContent value="statutory" className="m-0 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="pan">Income Tax PAN</Label>
                    <Input
                      id="pan"
                      placeholder="ABCDE1234F"
                      value={formData.pan || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, pan: e.target.value.toUpperCase() }))}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="aadhaar">Aadhaar (12 Digits)</Label>
                    <Input
                      id="aadhaar"
                      placeholder="123456789012"
                      value={formData.aadhaar || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, aadhaar: e.target.value.replace(/\D/g, '').slice(0, 12) }))}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="uan">EPFO UAN</Label>
                    <Input
                      id="uan"
                      placeholder="100987654321"
                      value={formData.uan || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, uan: e.target.value }))}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pf">PF Member ID</Label>
                    <Input
                      id="pf"
                      placeholder="MH/BAN/0012345"
                      value={formData.pfNumber || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, pfNumber: e.target.value }))}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="esi">ESIC Number</Label>
                    <Input
                      id="esi"
                      placeholder="3100012345"
                      value={formData.esiNumber || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, esiNumber: e.target.value }))}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t">
                  <div className="space-y-1.5">
                    <Label htmlFor="bank">Bank Name</Label>
                    <Input
                      id="bank"
                      placeholder="HDFC Bank"
                      value={formData.bankName || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, bankName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="acc">Account Number</Label>
                    <Input
                      id="acc"
                      placeholder="50100234567890"
                      value={formData.bankAccountNumber || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, bankAccountNumber: e.target.value }))}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ifsc">IFSC Code</Label>
                    <Input
                      id="ifsc"
                      placeholder="HDFC0000123"
                      value={formData.bankIfsc || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, bankIfsc: e.target.value.toUpperCase() }))}
                      className="font-mono"
                    />
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="p-4 px-6 border-t bg-muted/10">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : isEdit ? 'Update Profile' : 'Create Employee'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
