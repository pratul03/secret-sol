'use client';

import * as React from 'react';
import {
  SlidersHorizontal,
  Plus,
  Minus,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { WarehouseItem } from '@/queries/inventory.queries';
import { ProductItem } from '@/types/modules.types';

export type AdjustMode = 'INCREASE' | 'DECREASE' | 'SET';

interface StockAdjustDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductItem | null;
  warehouses: WarehouseItem[];
  onSubmit: (params: {
    warehouseId: string;
    productId: string;
    newQuantity: number;
    reason: string;
  }) => Promise<void>;
  isLoading?: boolean;
}

export function StockAdjustDialog({
  open,
  onOpenChange,
  product,
  warehouses,
  onSubmit,
  isLoading = false,
}: StockAdjustDialogProps) {
  const [adjustMode, setAdjustMode] = React.useState<AdjustMode>('INCREASE');
  const [warehouseId, setWarehouseId] = React.useState<string>('');
  const [qtyInput, setQtyInput] = React.useState<string>('10');
  const [reason, setReason] = React.useState<string>('Physical inventory cycle count');

  React.useEffect(() => {
    if (open) {
      setAdjustMode('INCREASE');
      setQtyInput('10');
      setReason('Physical inventory cycle count');
      const defaultWh = warehouses.find((w) => (w as any).isDefault) || warehouses[0];
      if (defaultWh) {
        setWarehouseId(defaultWh.id);
      }
    }
  }, [open, warehouses]);

  const currentQuantity = Number(product?.currentStock ?? 0);
  const deltaQty = parseFloat(qtyInput) || 0;

  let targetQuantity = currentQuantity;
  if (adjustMode === 'INCREASE') {
    targetQuantity = currentQuantity + deltaQty;
  } else if (adjustMode === 'DECREASE') {
    targetQuantity = Math.max(0, currentQuantity - deltaQty);
  } else {
    targetQuantity = Math.max(0, deltaQty);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    const whId = warehouseId || warehouses[0]?.id;
    if (!whId) {
      toast.error('No warehouse selected. Please choose a warehouse.');
      return;
    }

    if (deltaQty < 0) {
      toast.error('Adjustment quantity must be non-negative.');
      return;
    }

    await onSubmit({
      warehouseId: whId,
      productId: product.id,
      newQuantity: targetQuantity,
      reason: reason.trim() || 'Manual stock adjustment',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6 rounded-2xl border-border bg-card shadow-2xl">
        <DialogHeader className="pb-3 border-b border-border/50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold tracking-tight">
                Adjust Inventory Stock
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Record physical audit counts, manual receipts, or damage scrap.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Target Product Summary Card */}
          <div className="p-3 rounded-xl bg-muted/50 border border-border/60 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">{product?.name}</p>
              <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                SKU: {(product as any)?.sku || product?.code}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-muted-foreground uppercase font-medium">
                Current Stock
              </span>
              <p className="text-sm font-bold text-foreground font-mono">
                {currentQuantity} units
              </p>
            </div>
          </div>

          {/* Warehouse Selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Select Warehouse</Label>
            <Select value={warehouseId} onValueChange={setWarehouseId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose Warehouse" />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map((wh) => (
                  <SelectItem key={wh.id} value={wh.id}>
                    {wh.name} ({wh.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Adjustment Type Segmented Control */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Adjustment Action</Label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-muted/60 rounded-xl border border-border/50">
              <button
                type="button"
                onClick={() => setAdjustMode('INCREASE')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  adjustMode === 'INCREASE'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                Increase
              </button>

              <button
                type="button"
                onClick={() => setAdjustMode('DECREASE')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  adjustMode === 'DECREASE'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Minus className="h-3.5 w-3.5" />
                Decrease
              </button>

              <button
                type="button"
                onClick={() => setAdjustMode('SET')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  adjustMode === 'SET'
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Set Count
              </button>
            </div>
          </div>

          {/* Quantity Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="adjust-qty" className="text-xs font-medium">
                {adjustMode === 'SET' ? 'New Physical Count Quantity' : 'Adjustment Amount'}
              </Label>
              <span className="text-[11px] text-muted-foreground font-mono">
                Resulting: <strong className="text-foreground">{targetQuantity}</strong> units
              </span>
            </div>
            <Input
              id="adjust-qty"
              type="number"
              min="0"
              step="1"
              value={qtyInput}
              onChange={(e) => setQtyInput(e.target.value)}
              className="font-mono text-base font-semibold"
            />
          </div>

          {/* Quick Reason Chips */}
          <div className="space-y-1.5">
            <Label htmlFor="adjust-reason" className="text-xs font-medium">
              Reason / Audit Note
            </Label>
            <Input
              id="adjust-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Stock audit variance, Damaged in transit"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'Cycle Count Audit',
                'Damaged Goods Scrap',
                'Customer Return',
                'Shipment Variance',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setReason(chip)}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-border/50 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="gap-2 cursor-pointer">
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Recording...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Apply Adjustment
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
