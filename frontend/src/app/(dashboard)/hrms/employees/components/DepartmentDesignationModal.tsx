'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useDepartments,
  useCreateDepartment,
  useDesignations,
  useCreateDesignation,
} from '@/queries/hrms.queries';
import { Building, Briefcase, Plus, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DepartmentDesignationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DepartmentDesignationModal({
  open,
  onOpenChange,
}: DepartmentDesignationModalProps) {
  const { data: departments, isLoading: loadingDepts } = useDepartments();
  const { data: designations, isLoading: loadingDesigs } = useDesignations();

  const createDeptMutation = useCreateDepartment();
  const createDesigMutation = useCreateDesignation();

  // New Department Form State
  const [deptName, setDeptName] = React.useState('');
  const [deptCode, setDeptCode] = React.useState('');

  // New Designation Form State
  const [desigName, setDesigName] = React.useState('');
  const [desigCode, setDesigCode] = React.useState('');
  const [desigDeptId, setDesigDeptId] = React.useState<string>('none');

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName) return;
    await createDeptMutation.mutateAsync({
      name: deptName,
      code: deptCode || undefined,
    });
    setDeptName('');
    setDeptCode('');
  };

  const handleCreateDesig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!desigName) return;
    await createDesigMutation.mutateAsync({
      name: desigName,
      code: desigCode || undefined,
      departmentId: desigDeptId === 'none' ? undefined : desigDeptId,
    });
    setDesigName('');
    setDesigCode('');
    setDesigDeptId('none');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="h-5 w-5 text-primary" />
            Departments & Designations
          </DialogTitle>
          <DialogDescription>
            Configure enterprise organizational hierarchy and job roles.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="departments" className="w-full mt-2">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="departments" className="gap-2">
              <Building className="h-4 w-4" /> Departments ({departments?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="designations" className="gap-2">
              <Briefcase className="h-4 w-4" /> Designations ({designations?.length || 0})
            </TabsTrigger>
          </TabsList>

          {/* Departments Tab */}
          <TabsContent value="departments" className="space-y-4 pt-4">
            <form onSubmit={handleCreateDept} className="p-3 bg-muted/40 rounded-lg border space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Add New Department
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 space-y-1">
                  <Label htmlFor="deptName" className="text-xs">Department Name *</Label>
                  <Input
                    id="deptName"
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    placeholder="e.g. Quality Assurance"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="deptCode" className="text-xs">Code</Label>
                  <Input
                    id="deptCode"
                    value={deptCode}
                    onChange={(e) => setDeptCode(e.target.value.toUpperCase())}
                    placeholder="QA"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button size="sm" type="submit" disabled={createDeptMutation.isPending} className="gap-1.5">
                  {createDeptMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Create Department
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground block">Existing Departments</span>
              {loadingDepts ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Loading departments...</div>
              ) : departments?.length ? (
                <div className="divide-y rounded-lg border bg-card">
                  {departments.map((dept) => (
                    <div key={dept.id} className="p-3 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{dept.name}</span>
                        {dept.code && (
                          <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-muted">
                            {dept.code}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {dept.employeeCount ? `${dept.employeeCount} staff` : 'Active'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">No departments created yet.</p>
              )}
            </div>
          </TabsContent>

          {/* Designations Tab */}
          <TabsContent value="designations" className="space-y-4 pt-4">
            <form onSubmit={handleCreateDesig} className="p-3 bg-muted/40 rounded-lg border space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Add New Designation
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="desigName" className="text-xs">Designation Name *</Label>
                  <Input
                    id="desigName"
                    value={desigName}
                    onChange={(e) => setDesigName(e.target.value)}
                    placeholder="e.g. Lead QA Engineer"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="desigCode" className="text-xs">Code</Label>
                  <Input
                    id="desigCode"
                    value={desigCode}
                    onChange={(e) => setDesigCode(e.target.value.toUpperCase())}
                    placeholder="L-QA"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="desigDept" className="text-xs">Department</Label>
                  <Select value={desigDeptId} onValueChange={setDesigDeptId}>
                    <SelectTrigger id="desigDept">
                      <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">General / Org-wide</SelectItem>
                      {departments?.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button size="sm" type="submit" disabled={createDesigMutation.isPending} className="gap-1.5">
                  {createDesigMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Create Designation
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground block">Existing Designations</span>
              {loadingDesigs ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Loading designations...</div>
              ) : designations?.length ? (
                <div className="divide-y rounded-lg border bg-card">
                  {designations.map((desig) => (
                    <div key={desig.id} className="p-3 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{desig.name}</span>
                        {desig.code && (
                          <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-muted">
                            {desig.code}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {typeof desig.department === 'object' ? desig.department?.name : 'General'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">No designations created yet.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
