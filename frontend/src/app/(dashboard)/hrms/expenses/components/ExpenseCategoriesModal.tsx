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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useExpenseCategories, useCreateExpenseCategory } from '@/queries/hrms.queries';
import { toast } from 'sonner';
import { Settings2, Plus, Loader2 } from 'lucide-react';

interface ExpenseCategoriesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExpenseCategoriesModal({ open, onOpenChange }: ExpenseCategoriesModalProps) {
  const { data: categories, isLoading, refetch } = useExpenseCategories();
  const createMutation = useCreateExpenseCategory();

  const [name, setName] = React.useState('');
  const [code, setCode] = React.useState('');
  const [maxLimit, setMaxLimit] = React.useState('');
  const [description, setDescription] = React.useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) return;
    try {
      await createMutation.mutateAsync({
        name,
        code: code.toUpperCase(),
        maxLimit: maxLimit ? Number(maxLimit) : undefined,
        description: description || undefined,
      });
      toast.success('Expense category defined successfully');
      setName('');
      setCode('');
      setMaxLimit('');
      setDescription('');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create category');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-primary" />
            Expense Categories & Spending Caps
          </DialogTitle>
          <DialogDescription>
            Configure valid employee reimbursement heads and maximum claim limits.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreate} className="p-3 bg-muted/40 rounded-lg border space-y-3 mt-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
            Add New Expense Category
          </span>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="catName" className="text-xs">Category Title *</Label>
              <Input
                id="catName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Travel & Commute"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="catCode" className="text-xs">Code *</Label>
              <Input
                id="catCode"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="TRAVEL"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="catLimit" className="text-xs">Max Cap (₹)</Label>
              <Input
                id="catLimit"
                type="number"
                value={maxLimit}
                onChange={(e) => setMaxLimit(e.target.value)}
                placeholder="10000"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="catDesc" className="text-xs">Description</Label>
            <Input
              id="catDesc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Flights, trains, cab fares incurred during official business trips"
            />
          </div>

          <div className="flex justify-end pt-1">
            <Button size="sm" type="submit" disabled={createMutation.isPending} className="gap-1.5">
              {createMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Create Category
            </Button>
          </div>
        </form>

        <div className="space-y-2 mt-4">
          <span className="text-xs font-medium text-muted-foreground block">
            Existing Expense Categories ({categories?.length || 0})
          </span>
          {isLoading ? (
            <p className="text-xs text-muted-foreground text-center py-4">Loading categories...</p>
          ) : categories?.length ? (
            <div className="divide-y rounded-lg border bg-card">
              {categories.map((cat) => (
                <div key={cat.id} className="p-3.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-foreground">{cat.name}</span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted ml-2">
                      {cat.code}
                    </span>
                    {cat.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{cat.description}</p>
                    )}
                  </div>
                  <span className="font-mono text-xs font-semibold text-primary">
                    {cat.maxLimit ? `Cap: ₹${cat.maxLimit.toLocaleString('en-IN')}` : 'No Limit'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-4">No expense categories created yet.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
