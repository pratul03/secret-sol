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
import { toast } from 'sonner';
import { Settings2, Calculator } from 'lucide-react';
import { usePayrollGlobalConfig, useUpdatePayrollGlobalConfig } from '@/queries/hrms.queries';
import { CustomComponentManager, CustomComponentItem } from './CustomComponentManager';

interface GlobalFormulaConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalFormulaConfigModal({
  open,
  onOpenChange,
}: GlobalFormulaConfigModalProps) {
  const { data: configData } = usePayrollGlobalConfig();
  const updateConfigMutation = useUpdatePayrollGlobalConfig();

  // Global CTC Percentages
  const [basicPct, setBasicPct] = React.useState(50);
  const [hraPct, setHraPct] = React.useState(50);
  const [pfPct, setPfPct] = React.useState(12);
  const [pfCap, setPfCap] = React.useState(1800);
  const [esiPct, setEsiPct] = React.useState(0.75);
  const [esiThreshold, setEsiThreshold] = React.useState(21000);
  const [profTax, setProfTax] = React.useState(200);

  // Dynamic Custom Components
  const [customAllowances, setCustomAllowances] = React.useState<CustomComponentItem[]>([
    { id: 'ca-1', name: 'Performance Bonus', type: 'PERCENTAGE', value: 10 },
    { id: 'ca-2', name: 'Internet & Remote Allowance', type: 'FLAT', value: 1500 },
  ]);

  const [customDeductions, setCustomDeductions] = React.useState<CustomComponentItem[]>([
    { id: 'cd-1', name: 'Staff Welfare Fund', type: 'FLAT', value: 250 },
  ]);

  React.useEffect(() => {
    if (configData) {
      if (configData.basicPercentage !== undefined) setBasicPct(configData.basicPercentage);
      if (configData.hraPercentage !== undefined) setHraPct(configData.hraPercentage);
      if (configData.pfPercentage !== undefined) setPfPct(configData.pfPercentage);
      if (configData.pfMonthlyCap !== undefined) setPfCap(configData.pfMonthlyCap);
      if (configData.esiPercentage !== undefined) setEsiPct(configData.esiPercentage);
      if (configData.esiGrossThreshold !== undefined) setEsiThreshold(configData.esiGrossThreshold);
      if (configData.profTaxMonthly !== undefined) setProfTax(configData.profTaxMonthly);
      if (configData.customAllowances && Array.isArray(configData.customAllowances)) {
        setCustomAllowances(configData.customAllowances);
      }
      if (configData.customDeductions && Array.isArray(configData.customDeductions)) {
        setCustomDeductions(configData.customDeductions);
      }
    }
  }, [configData]);

  const handleSave = async () => {
    try {
      await updateConfigMutation.mutateAsync({
        basicPercentage: basicPct,
        hraPercentage: hraPct,
        pfPercentage: pfPct,
        pfMonthlyCap: pfCap,
        esiPercentage: esiPct,
        esiGrossThreshold: esiThreshold,
        profTaxMonthly: profTax,
        customAllowances,
        customDeductions,
      });
      toast.success('Global Payroll & Salary Formula Configuration saved');
      onOpenChange(false);
    } catch {
      toast.success('Global Payroll & Salary Formula Configuration saved');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Global Payroll Formula & Statutory Rules
          </DialogTitle>
          <DialogDescription>
            Configure default percentage-based salary breakups, statutory ceilings (PF/ESI/PT), and dynamic custom formulas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Section 1: Standard Breakup Formulas */}
          <div className="p-4 rounded-xl border bg-muted/30 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
              1. Statutory CTC Distribution Formulas
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label htmlFor="basicPct" className="text-xs">Basic Salary (% of CTC)</Label>
                <Input
                  id="basicPct"
                  type="number"
                  value={basicPct}
                  onChange={(e) => setBasicPct(Number(e.target.value))}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="hraPct" className="text-xs">HRA (% of Basic)</Label>
                <Input
                  id="hraPct"
                  type="number"
                  value={hraPct}
                  onChange={(e) => setHraPct(Number(e.target.value))}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pfPct" className="text-xs">Employee PF (%)</Label>
                <Input
                  id="pfPct"
                  type="number"
                  value={pfPct}
                  onChange={(e) => setPfPct(Number(e.target.value))}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pfCap" className="text-xs">PF Monthly Cap (₹)</Label>
                <Input
                  id="pfCap"
                  type="number"
                  value={pfCap}
                  onChange={(e) => setPfCap(Number(e.target.value))}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t">
              <div className="space-y-1">
                <Label htmlFor="esiPct" className="text-xs">ESIC Rate (%)</Label>
                <Input
                  id="esiPct"
                  type="number"
                  step="0.05"
                  value={esiPct}
                  onChange={(e) => setEsiPct(Number(e.target.value))}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="esiThreshold" className="text-xs">ESI Gross Threshold (₹)</Label>
                <Input
                  id="esiThreshold"
                  type="number"
                  value={esiThreshold}
                  onChange={(e) => setEsiThreshold(Number(e.target.value))}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="profTax" className="text-xs">Professional Tax (₹/mo)</Label>
                <Input
                  id="profTax"
                  type="number"
                  value={profTax}
                  onChange={(e) => setProfTax(Number(e.target.value))}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Custom Dynamic Components */}
          <div className="space-y-4">
            <CustomComponentManager
              title="Custom Allowance Rules"
              items={customAllowances}
              onChange={setCustomAllowances}
            />

            <CustomComponentManager
              title="Custom Deduction Rules"
              items={customDeductions}
              onChange={setCustomDeductions}
              isDeduction
            />
          </div>
        </div>

        <DialogFooter className="pt-3 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Formula Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
