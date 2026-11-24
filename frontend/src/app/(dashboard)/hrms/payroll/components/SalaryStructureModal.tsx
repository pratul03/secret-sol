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
import { useCreateSalaryStructure } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { Layers, Plus, Loader2 } from 'lucide-react';

interface SalaryStructureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function SalaryStructureModal({
  open,
  onOpenChange,
  onSuccess,
}: SalaryStructureModalProps) {
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [ctc, setCtc] = React.useState('1200000');
  const [basic, setBasic] = React.useState('600000');
  const [hra, setHra] = React.useState('300000');
  const [special, setSpecial] = React.useState('256800');
  const [empPf, setEmpPf] = React.useState('21600');
  const [empEsi, setEmpEsi] = React.useState('21600');

  const createMutation = useCreateSalaryStructure();

  // Auto-calculate components when CTC changes
  const handleCtcChange = (value: string) => {
    setCtc(value);
    const ctcNum = Number(value) || 0;
    const b = Math.round(ctcNum * 0.5); // 50% Basic
    const h = Math.round(b * 0.5); // 50% of Basic HRA
    const pf = Math.min(21600, Math.round(b * 0.12));
    const esi = ctcNum / 12 <= 21000 ? Math.round(ctcNum * 0.0325) : 0;
    const spec = Math.max(0, ctcNum - (b + h + pf + esi));

    setBasic(String(b));
    setHra(String(h));
    setSpecial(String(spec));
    setEmpPf(String(pf));
    setEmpEsi(String(esi));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error('Please enter a structure name');
      return;
    }

    try {
      await createMutation.mutateAsync({
        name,
        description: description || undefined,
        ctc: Number(ctc),
        basic: Number(basic),
        hra: Number(hra),
        specialAllowance: Number(special),
        employerPf: Number(empPf),
        employerEsi: Number(empEsi),
      });

      toast.success('Salary structure template created');
      onOpenChange(false);
      onSuccess?.();
      setName('');
      setDescription('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create structure template');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            Create Salary Structure Template
          </DialogTitle>
          <DialogDescription>
            Define reusable compensation bands with automated CTC component distributions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="structName">Template Name *</Label>
              <Input
                id="structName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Senior Software Engineer Band (L3)"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="structCtc">Annual CTC (₹) *</Label>
              <Input
                id="structCtc"
                type="number"
                value={ctc}
                onChange={(e) => handleCtcChange(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="structBasic">Basic Salary (₹/yr)</Label>
              <Input
                id="structBasic"
                type="number"
                value={basic}
                onChange={(e) => setBasic(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="structHra">HRA (₹/yr)</Label>
              <Input
                id="structHra"
                type="number"
                value={hra}
                onChange={(e) => setHra(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="structSpecial">Special Allowance (₹/yr)</Label>
              <Input
                id="structSpecial"
                type="number"
                value={special}
                onChange={(e) => setSpecial(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="structPf">Employer PF (₹/yr)</Label>
              <Input
                id="structPf"
                type="number"
                value={empPf}
                onChange={(e) => setEmpPf(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="structEsi">Employer ESI (₹/yr)</Label>
              <Input
                id="structEsi"
                type="number"
                value={empEsi}
                onChange={(e) => setEmpEsi(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="structDesc">Description / Role Eligibility</Label>
            <Input
              id="structDesc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Applicable for Engineering staff with 4-7 years experience"
            />
          </div>

          <DialogFooter className="pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Saving...' : 'Save Structure Template'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
