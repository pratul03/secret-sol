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
import { CustomDateCalendar } from '@/components/custom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useExpenseCategories, useCreateExpenseClaim } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { Receipt } from 'lucide-react';

interface CreateExpenseClaimModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateExpenseClaimModal({
  open,
  onOpenChange,
  onSuccess,
}: CreateExpenseClaimModalProps) {
  const { data: categories } = useExpenseCategories();
  const createMutation = useCreateExpenseClaim();

  const [categoryId, setCategoryId] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [claimDate, setClaimDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [receiptUrl, setReceiptUrl] = React.useState('');
  const [notes, setNotes] = React.useState('');

  React.useEffect(() => {
    if (categories?.length && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      toast.error('Please select an expense category');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      toast.error('Please enter a valid expense amount');
      return;
    }

    try {
      await createMutation.mutateAsync({
        categoryId,
        amount: Number(amount),
        claimDate,
        receiptUrl: receiptUrl || undefined,
        notes: notes || undefined,
      });

      toast.success('Expense claim submitted for approval');
      onOpenChange(false);
      onSuccess?.();
      setAmount('');
      setReceiptUrl('');
      setNotes('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit expense claim');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            Submit Expense Claim
          </DialogTitle>
          <DialogDescription>
            File a reimbursement claim for business travel, client meals, or operational expenses.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="expCat">Expense Category *</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="expCat">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name} ({cat.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="expAmount">Claim Amount (₹) *</Label>
              <Input
                id="expAmount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="2500"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expDate">Expense Date *</Label>
              <CustomDateCalendar
                value={claimDate}
                onChange={(d) => {
                  if (d instanceof Date) {
                    const yyyy = d.getFullYear();
                    const mm = String(d.getMonth() + 1).padStart(2, '0');
                    const dd = String(d.getDate()).padStart(2, '0');
                    setClaimDate(`${yyyy}-${mm}-${dd}`);
                  }
                }}
                placeholder="Select expense date"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="receiptUrl">Receipt URL / Document Link</Label>
            <Input
              id="receiptUrl"
              value={receiptUrl}
              onChange={(e) => setReceiptUrl(e.target.value)}
              placeholder="https://drive.google.com/... or receipt file ID"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expNotes">Business Justification / Description</Label>
            <Input
              id="expNotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Flight ticket for Bangalore client demo"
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
              {createMutation.isPending ? 'Submitting...' : 'Submit Claim'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
