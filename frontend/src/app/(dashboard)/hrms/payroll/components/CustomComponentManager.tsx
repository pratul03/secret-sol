'use client';

import * as React from 'react';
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
import { Plus, Trash2, X } from 'lucide-react';

export interface CustomComponentItem {
  id?: string;
  name: string;
  type: 'PERCENTAGE' | 'FLAT';
  value: number;
  limit?: number;
  threshold?: number;
}

interface CustomComponentManagerProps {
  title: string;
  items: CustomComponentItem[];
  onChange: (items: CustomComponentItem[]) => void;
  isDeduction?: boolean;
}

export function CustomComponentManager({
  title,
  items,
  onChange,
  isDeduction = false,
}: CustomComponentManagerProps) {
  const [isAdding, setIsAdding] = React.useState(false);
  const [name, setName] = React.useState('');
  const [type, setType] = React.useState<'PERCENTAGE' | 'FLAT'>('PERCENTAGE');
  const [value, setValue] = React.useState('');
  const [limit, setLimit] = React.useState('');
  const [threshold, setThreshold] = React.useState('');

  const handleAdd = () => {
    if (!name.trim()) return;
    const newItem: CustomComponentItem = {
      id: `comp-${Date.now()}`,
      name: name.trim(),
      type,
      value: Number(value) || 0,
      limit: limit ? Number(limit) : undefined,
      threshold: threshold ? Number(threshold) : undefined,
    };
    onChange([...items, newItem]);
    setName('');
    setValue('');
    setLimit('');
    setThreshold('');
    setIsAdding(false);
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b">
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</h4>
          <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-muted font-semibold">
            {items.length}
          </span>
        </div>
        {!isAdding && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 text-xs gap-1"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-3 w-3" />
            Add {isDeduction ? 'Deduction' : 'Allowance'}
          </Button>
        )}
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="p-3 bg-muted/40 rounded-lg border space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">
              New {isDeduction ? 'Deduction' : 'Allowance'} Rule
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => setIsAdding(false)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="space-y-1 col-span-2">
              <Label className="text-[11px]">Component Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isDeduction ? 'e.g. Loan Recovery' : 'e.g. Remote Work Allowance'}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Rule Type</Label>
              <Select value={type} onValueChange={(v: 'PERCENTAGE' | 'FLAT') => setType(v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENTAGE">% of Basic</SelectItem>
                  <SelectItem value="FLAT">Flat Amount (₹)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Value *</Label>
              <Input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type === 'PERCENTAGE' ? '10%' : '2000'}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[11px]">Maximum Cap Limit (₹, optional)</Label>
              <Input
                type="number"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                placeholder="No Limit"
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Gross Salary Threshold (₹, optional)</Label>
              <Input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="Applies to all"
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-7 text-xs"
              onClick={handleAdd}
            >
              Save Component
            </Button>
          </div>
        </div>
      )}

      {/* List Existing Custom Components */}
      {items.length > 0 ? (
        <div className="divide-y rounded-lg border bg-card text-xs">
          {items.map((item, idx) => (
            <div key={item.id || idx} className="p-2.5 flex items-center justify-between">
              <div>
                <span className="font-semibold text-foreground">{item.name}</span>
                <p className="text-[11px] text-muted-foreground">
                  {item.type === 'PERCENTAGE' ? `${item.value}% of Basic` : `₹${item.value.toLocaleString('en-IN')} Flat`}
                  {item.limit ? ` • Cap: ₹${item.limit.toLocaleString('en-IN')}` : ''}
                  {item.threshold ? ` • Threshold: ₹${item.threshold.toLocaleString('en-IN')}` : ''}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                onClick={() => handleRemove(idx)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground text-center py-2">
          No custom {isDeduction ? 'deductions' : 'allowances'} configured.
        </p>
      )}
    </div>
  );
}
