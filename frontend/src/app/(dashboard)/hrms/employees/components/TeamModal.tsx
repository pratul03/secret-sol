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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TeamItem, DepartmentItem, EmployeeItem } from '@/types/modules.types';
import { Users2, Shield } from 'lucide-react';

interface TeamModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: TeamItem | null;
  departments: DepartmentItem[];
  employees: EmployeeItem[];
  onSubmit: (data: Partial<TeamItem>) => Promise<void>;
  isLoading?: boolean;
}

export function TeamModal({
  open,
  onOpenChange,
  initialData,
  departments,
  employees,
  onSubmit,
  isLoading,
}: TeamModalProps) {
  const isEdit = !!initialData;

  const [formData, setFormData] = React.useState<Partial<TeamItem>>({
    name: '',
    code: '',
    description: '',
    departmentId: '',
    teamLeadId: '',
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        code: initialData.code || '',
        description: initialData.description || '',
        departmentId: initialData.departmentId || initialData.department?.id || '',
        teamLeadId: initialData.teamLeadId || initialData.teamLead?.id || '',
      });
    } else {
      setFormData({
        name: '',
        code: '',
        description: '',
        departmentId: departments[0]?.id || '',
        teamLeadId: '',
      });
    }
  }, [initialData, departments, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      name: formData.name?.trim(),
      code: formData.code?.trim().toUpperCase(),
      description: formData.description?.trim(),
      departmentId: formData.departmentId || undefined,
      teamLeadId: formData.teamLeadId || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users2 className="h-5 w-5 text-primary" />
            {isEdit ? 'Edit Team' : 'Create Functional Team'}
          </DialogTitle>
          <DialogDescription>
            Group staff into agile functional squads, assign leadership, and track team velocity.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="team-name">Team Name *</Label>
            <Input
              id="team-name"
              placeholder="e.g. Core Platform Engineering"
              value={formData.name || ''}
              onChange={(e) => {
                const name = e.target.value;
                setFormData((prev) => ({
                  ...prev,
                  name,
                  code: isEdit ? prev.code : name.replace(/[^a-zA-Z0-9]/g, '-').toUpperCase().slice(0, 16),
                }));
              }}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="team-code">Team Code *</Label>
            <Input
              id="team-code"
              placeholder="e.g. CORE-PLATFORM"
              value={formData.code || ''}
              onChange={(e) => setFormData((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
              required
              className="font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Department</Label>
            <Select
              value={formData.departmentId || 'none'}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, departmentId: val === 'none' ? '' : val }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Department</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Team Lead</Label>
            <Select
              value={formData.teamLeadId || 'none'}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, teamLeadId: val === 'none' ? '' : val }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Team Lead" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Team Lead Assigned</SelectItem>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName} ({emp.employeeCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="team-description">Description</Label>
            <Textarea
              id="team-description"
              placeholder="Team mission, core deliverables, and primary responsibilities..."
              value={formData.description || ''}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Team'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
