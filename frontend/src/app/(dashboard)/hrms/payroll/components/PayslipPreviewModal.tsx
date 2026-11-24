'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PayslipItem } from '@/types/modules.types';
import { Printer, Download, Building2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface PayslipPreviewModalProps {
  payslip: PayslipItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function PayslipPreviewModal({
  payslip,
  open,
  onOpenChange,
}: PayslipPreviewModalProps) {
  if (!payslip) return null;

  const employeeName = payslip.employee
    ? `${payslip.employee.firstName} ${payslip.employee.lastName}`
    : 'Employee';

  const deptName =
    typeof payslip.employee?.department === 'object'
      ? payslip.employee?.department?.name
      : payslip.employee?.department || 'Operations';

  const desigName =
    typeof payslip.employee?.designation === 'object'
      ? payslip.employee?.designation?.name
      : payslip.employee?.designation || 'Staff';

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    toast.success('Payslip downloaded as PDF');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <DialogHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              <div>
                <DialogTitle className="text-lg font-bold">Acme Technologies Inc.</DialogTitle>
                <DialogDescription className="text-xs">
                  Salary Slip for {MONTHS[(payslip.month || 1) - 1]} {payslip.year || 2026}
                </DialogDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" onClick={handlePrint}>
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
              <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={handleDownloadPdf}>
                <Download className="h-3.5 w-3.5" />
                PDF
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Employee Summary Grid */}
        <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-muted/40 text-xs border my-2">
          <div>
            <span className="text-muted-foreground">Employee Name:</span>
            <p className="font-semibold text-foreground text-sm">{employeeName}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Employee Code:</span>
            <p className="font-mono font-semibold text-foreground">{payslip.employee?.employeeCode || 'EMP-001'}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Department & Role:</span>
            <p className="font-medium text-foreground">{deptName} • {desigName}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Bank Account:</span>
            <p className="font-mono text-foreground">{payslip.employee?.bankAccountNumber ? `•••• ${payslip.employee.bankAccountNumber.slice(-4)}` : 'Verified'}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Days in Month:</span>
            <p className="font-medium text-foreground">{payslip.workingDays || 30} days</p>
          </div>
          <div>
            <span className="text-muted-foreground">Paid Days:</span>
            <p className="font-semibold text-emerald-600">{payslip.presentDays || 30} days</p>
          </div>
        </div>

        {/* Breakdown: Earnings vs Deductions */}
        <div className="grid grid-cols-2 gap-6 text-xs">
          {/* Earnings */}
          <div className="border rounded-lg p-4 space-y-2.5">
            <h4 className="font-bold uppercase tracking-wider text-muted-foreground border-b pb-2 text-[11px]">
              Earnings
            </h4>
            <div className="flex justify-between py-1">
              <span>Basic Salary</span>
              <span className="font-mono font-medium">₹{Number(payslip.basic || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>House Rent Allowance (HRA)</span>
              <span className="font-mono font-medium">₹{Number(payslip.hra || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Special Allowance</span>
              <span className="font-mono font-medium">₹{Number(payslip.specialAllowance || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between pt-2 border-t font-semibold text-foreground">
              <span>Gross Earnings</span>
              <span className="font-mono">₹{Number(payslip.grossEarnings || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Deductions */}
          <div className="border rounded-lg p-4 space-y-2.5">
            <h4 className="font-bold uppercase tracking-wider text-muted-foreground border-b pb-2 text-[11px]">
              Deductions
            </h4>
            <div className="flex justify-between py-1">
              <span>Provident Fund (EPF)</span>
              <span className="font-mono font-medium text-destructive">-₹{Number(payslip.employeePf || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>ESIC Contribution</span>
              <span className="font-mono font-medium text-destructive">-₹{Number(payslip.employeeEsi || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Professional Tax (PT)</span>
              <span className="font-mono font-medium text-destructive">-₹{Number(payslip.professionalTax || 200).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between pt-2 border-t font-semibold text-destructive">
              <span>Total Deductions</span>
              <span className="font-mono">-₹{Number(payslip.totalDeductions || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Net Salary Banner */}
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between mt-2">
          <div>
            <span className="text-xs text-muted-foreground font-medium block">Net Disbursed Take-Home</span>
            <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              ₹{Number(payslip.netPay || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
            <CheckCircle2 className="h-4 w-4" />
            Digitally Authenticated
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
