'use client';

import * as React from 'react';
import {
  Layers,
  Warehouse,
  TrendingUp,
  FileText,
  SlidersHorizontal,
  Pencil,
  Ban,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { StatusBadge } from '@/components/custom';
import { ProductItem } from '@/types/modules.types';
import { ProductDetailItem } from '@/queries/inventory.queries';

interface ProductDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductItem | null;
  productDetail: ProductDetailItem | null | undefined;
  isLoading?: boolean;
  onOpenAdjust: (product: ProductItem) => void;
  onOpenEdit: (product: ProductItem) => void;
  onToggleDiscontinue: (product: ProductItem) => void;
}

export function ProductDetailSheet({
  open,
  onOpenChange,
  product,
  productDetail,
  isLoading = false,
  onOpenAdjust,
  onOpenEdit,
  onToggleDiscontinue,
}: ProductDetailSheetProps) {
  if (!product) return null;

  const rawProd = product as any;
  const isDiscontinued = rawProd.isActive === false || product.status === 'INACTIVE';
  const sellingPrice = Number(product.sellingPrice ?? 0);
  const costPrice = Number(product.costPrice ?? 0);
  const marginPercent =
    sellingPrice > 0 ? Math.round(((sellingPrice - costPrice) / sellingPrice) * 100) : 0;

  const currentStock = Number(product.currentStock ?? 0);
  const reservedStock = 0; // Default holding reserved stock

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-xl w-full p-6 overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-border/50">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-muted">
                {rawProd.sku || product.code || 'SKU'}
              </span>
              <StatusBadge status={isDiscontinued ? 'DISCONTINUED' : product.status || 'ACTIVE'} />
            </div>
            <SheetTitle className="text-xl font-bold tracking-tight text-foreground">
              {product.name}
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground mt-1">
              Comprehensive product profile, warehouse allocations, and unit costing.
            </SheetDescription>
          </div>
        </SheetHeader>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="text-xs">Loading live product ledger...</span>
          </div>
        ) : (
          <div className="space-y-6 pt-5">
            {/* Financial Metrics Cards */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-card border border-border/60 shadow-xs">
                <span className="text-[10px] text-muted-foreground uppercase font-medium">
                  Selling Price
                </span>
                <p className="text-base font-bold font-mono text-foreground mt-0.5">
                  ₹{sellingPrice.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-card border border-border/60 shadow-xs">
                <span className="text-[10px] text-muted-foreground uppercase font-medium">
                  Cost Price
                </span>
                <p className="text-base font-bold font-mono text-foreground mt-0.5">
                  ₹{costPrice.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shadow-xs">
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 uppercase font-medium flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Gross Margin
                </span>
                <p className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {marginPercent}%
                </p>
              </div>
            </div>

            {/* Inventory Holdings & Stock Summary */}
            <div className="space-y-3 p-4 rounded-2xl bg-muted/40 border border-border/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-primary" />
                  Live Inventory Status
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs gap-1.5 cursor-pointer bg-card hover:bg-secondary"
                  onClick={() => onOpenAdjust(product)}
                >
                  <SlidersHorizontal className="h-3 w-3 text-primary" />
                  Adjust Quantity
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-card p-2.5 rounded-lg border border-border/50 text-center">
                  <span className="text-[10px] text-muted-foreground uppercase">On Hand Total</span>
                  <p className="text-base font-bold font-mono text-foreground mt-0.5">
                    {currentStock}
                  </p>
                </div>

                <div className="bg-card p-2.5 rounded-lg border border-border/50 text-center">
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase">
                    Available
                  </span>
                  <p className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {Math.max(0, currentStock - reservedStock)}
                  </p>
                </div>

                <div className="bg-card p-2.5 rounded-lg border border-border/50 text-center">
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 uppercase">
                    Holding / Reserved
                  </span>
                  <p className="text-base font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                    {reservedStock}
                  </p>
                </div>
              </div>

              {/* Warehouse Stock Breakdown */}
              {productDetail?.stockItems && productDetail.stockItems.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border/50">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Stock by Warehouse
                  </span>
                  <div className="space-y-1.5">
                    {productDetail.stockItems.map((si) => (
                      <div
                        key={si.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-card border border-border/40 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Warehouse className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-medium text-foreground">
                            {si.warehouse?.name || 'Central Warehouse'}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            ({si.warehouse?.code || 'WH-01'})
                          </span>
                        </div>
                        <div className="font-mono font-semibold text-foreground">
                          {Number(si.quantity)} units
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Master Attributes & Classification */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <FileText className="h-4 w-4" />
                Item Master Details
              </span>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-card border border-border/60">
                  <span className="text-[10px] text-muted-foreground uppercase">Category</span>
                  <p className="font-medium text-foreground mt-0.5">
                    {typeof productDetail?.category === 'object' && productDetail.category !== null
                      ? productDetail.category.name
                      : typeof productDetail?.category === 'string'
                      ? productDetail.category
                      : typeof rawProd.category === 'object' && rawProd.category !== null
                      ? rawProd.category.name
                      : rawProd.category || 'General'}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-card border border-border/60">
                  <span className="text-[10px] text-muted-foreground uppercase">
                    Unit of Measurement
                  </span>
                  <p className="font-medium text-foreground mt-0.5">
                    {typeof productDetail?.uom === 'object' && productDetail.uom !== null
                      ? productDetail.uom.name
                      : typeof rawProd.uom === 'object' && rawProd.uom !== null
                      ? rawProd.uom.name
                      : rawProd.unit || 'Pieces'}{' '}
                    (
                    {typeof productDetail?.uom === 'object' && productDetail.uom !== null
                      ? productDetail.uom.symbol
                      : typeof rawProd.uom === 'object' && rawProd.uom !== null
                      ? rawProd.uom.symbol
                      : 'PCS'}
                    )
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-card border border-border/60">
                  <span className="text-[10px] text-muted-foreground uppercase">Barcode / EAN</span>
                  <p className="font-mono text-foreground mt-0.5">
                    {productDetail?.barcode || rawProd.barcode || 'None assigned'}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-card border border-border/60">
                  <span className="text-[10px] text-muted-foreground uppercase">HSN / SAC Code</span>
                  <p className="font-mono text-foreground mt-0.5">
                    {productDetail?.hsnCode || rawProd.hsnCode || 'Standard'}
                  </p>
                </div>
              </div>

              {/* Description */}
              {(rawProd.description || productDetail?.description) && (
                <div className="p-3 rounded-xl bg-card border border-border/60 text-xs">
                  <span className="text-[10px] text-muted-foreground uppercase">
                    Description & Specifications
                  </span>
                  <p className="text-muted-foreground mt-1 leading-relaxed">
                    {productDetail?.description || rawProd.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <SheetFooter className="pt-6 border-t border-border/50 flex flex-row items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onToggleDiscontinue(product)}
            className="text-xs cursor-pointer"
          >
            {isDiscontinued ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                Reactivate
              </>
            ) : (
              <>
                <Ban className="h-3.5 w-3.5 mr-1 text-destructive" />
                Discontinue
              </>
            )}
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onOpenEdit(product);
              }}
              className="text-xs gap-1 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5 text-blue-500" />
              Edit Details
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onOpenAdjust(product);
              }}
              className="text-xs gap-1 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Adjust Stock
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
