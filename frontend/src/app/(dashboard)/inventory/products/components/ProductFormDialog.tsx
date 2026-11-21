'use client';

import * as React from 'react';
import {
  Boxes,
  Plus,
  Loader2,
  Sparkles,
  Package,
  IndianRupee,
  Layers,
  CheckCircle2,
  AlertCircle,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
import { CategoryItem, UomItem, ProductDetailItem } from '@/queries/inventory.queries';
import { ProductItem } from '@/types/modules.types';

export interface ProductFormData {
  name: string;
  sku: string;
  categoryId: string;
  uomId: string;
  costPrice: string;
  sellingPrice: string;
  reorderLevel: string;
  barcode: string;
  hsnCode: string;
  description: string;
  isStocked: boolean;
  isActive: boolean;
}

export const INITIAL_FORM_DATA: ProductFormData = {
  name: '',
  sku: '',
  categoryId: 'none',
  uomId: '',
  costPrice: '',
  sellingPrice: '',
  reorderLevel: '10',
  barcode: '',
  hsnCode: '',
  description: '',
  isStocked: true,
  isActive: true,
};

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'add' | 'edit';
  initialData?: ProductItem | ProductDetailItem | null;
  categories: CategoryItem[];
  uoms: UomItem[];
  onSubmit: (data: ProductFormData) => Promise<void>;
  isLoading?: boolean;
}

export function ProductFormDialog({
  open,
  onOpenChange,
  mode,
  initialData,
  categories,
  uoms,
  onSubmit,
  isLoading = false,
}: ProductFormDialogProps) {
  const [formData, setFormData] = React.useState<ProductFormData>(INITIAL_FORM_DATA);
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialData) {
        const raw = initialData as any;
        const catId =
          typeof raw.category === 'object' && raw.category !== null
            ? raw.category.id
            : typeof raw.categoryId === 'string'
            ? raw.categoryId
            : 'none';

        const uomId =
          typeof raw.uom === 'object' && raw.uom !== null
            ? raw.uom.id
            : typeof raw.uomId === 'string'
            ? raw.uomId
            : uoms[0]?.id || '';

        setFormData({
          name: initialData.name || '',
          sku: raw.sku || initialData.code || '',
          categoryId: catId || 'none',
          uomId: uomId,
          costPrice: String(initialData.costPrice ?? 0),
          sellingPrice: String(initialData.sellingPrice ?? 0),
          reorderLevel: String(initialData.reorderLevel ?? 10),
          barcode: raw.barcode || '',
          hsnCode: raw.hsnCode || '',
          description: raw.description || '',
          isStocked: raw.isStocked !== false,
          isActive: raw.isActive !== false && initialData.status !== 'INACTIVE',
        });
      } else {
        const defaultUom = uoms.find((u) => u.isDefault) || uoms[0];
        setFormData({
          ...INITIAL_FORM_DATA,
          uomId: defaultUom ? defaultUom.id : '',
        });
      }
      setFormErrors({});
    }
  }, [open, mode, initialData, uoms]);

  const handleGenerateSku = () => {
    const prefix = formData.name
      ? formData.name
          .replace(/[^a-zA-Z0-9]/g, '')
          .slice(0, 4)
          .toUpperCase()
      : 'PRD';
    const rand = Math.floor(100 + Math.random() * 900);
    const generated = `${prefix || 'PRD'}-${rand}`;
    setFormData((prev) => ({ ...prev, sku: generated }));
    if (formErrors.sku) {
      setFormErrors((prev) => ({ ...prev, sku: '' }));
    }
  };

  const handleInputChange = (field: keyof ProductFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.sku.trim()) errors.sku = 'SKU / Item code is required';
    if (!formData.uomId) errors.uomId = 'Unit of measurement is required';
    if (formData.costPrice && Number(formData.costPrice) < 0) {
      errors.costPrice = 'Cost price cannot be negative';
    }
    if (formData.sellingPrice && Number(formData.sellingPrice) < 0) {
      errors.sellingPrice = 'Selling price cannot be negative';
    }
    if (formData.reorderLevel && Number(formData.reorderLevel) < 0) {
      errors.reorderLevel = 'Reorder level cannot be negative';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please resolve form errors before saving.');
      return;
    }
    await onSubmit(formData);
  };

  const isEdit = mode === 'edit';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl border-border bg-card shadow-2xl">
        <DialogHeader className="pb-4 border-b border-border/50">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                isEdit ? 'bg-blue-500/10 text-blue-600' : 'bg-primary/10 text-primary'
              }`}
            >
              {isEdit ? <Pencil className="h-5 w-5" /> : <Package className="h-5 w-5" />}
            </div>
            <div>
              <DialogTitle className="text-lg font-bold tracking-tight">
                {isEdit ? 'Edit Product Details' : 'Add New Product'}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                {isEdit
                  ? 'Update product identification, pricing, classification, and availability.'
                  : 'Create a new product item with SKU, category classification, and pricing.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          {/* Section 1: Basic Identifiers */}
          <div className="space-y-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Boxes className="h-3.5 w-3.5" />
              Product Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="form-prod-name" className="text-xs font-medium">
                  Product Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="form-prod-name"
                  placeholder="e.g. Biometric Face & Fingerprint Scanner"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={formErrors.name ? 'border-destructive' : ''}
                />
                {formErrors.name && (
                  <p className="text-[11px] text-destructive flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {formErrors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="form-prod-sku" className="text-xs font-medium">
                    SKU / Item Code <span className="text-destructive">*</span>
                  </Label>
                  {!isEdit && (
                    <button
                      type="button"
                      onClick={handleGenerateSku}
                      className="text-[11px] text-primary hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="h-3 w-3" />
                      Generate
                    </button>
                  )}
                </div>
                <Input
                  id="form-prod-sku"
                  placeholder="e.g. BIO-SCAN-01"
                  value={formData.sku}
                  onChange={(e) => handleInputChange('sku', e.target.value.toUpperCase())}
                  className={`font-mono ${formErrors.sku ? 'border-destructive' : ''}`}
                />
                {formErrors.sku && (
                  <p className="text-[11px] text-destructive flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {formErrors.sku}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="form-prod-barcode" className="text-xs font-medium">
                  Barcode / EAN (Optional)
                </Label>
                <Input
                  id="form-prod-barcode"
                  placeholder="e.g. 8901234567890"
                  value={formData.barcode}
                  onChange={(e) => handleInputChange('barcode', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Category</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(val) => handleInputChange('categoryId', val)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">General / Uncategorized</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name} ({cat.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  Unit of Measurement (UOM) <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.uomId}
                  onValueChange={(val) => handleInputChange('uomId', val)}
                >
                  <SelectTrigger className={`w-full ${formErrors.uomId ? 'border-destructive' : ''}`}>
                    <SelectValue placeholder="Select UOM" />
                  </SelectTrigger>
                  <SelectContent>
                    {uoms.map((uom) => (
                      <SelectItem key={uom.id} value={uom.id}>
                        {uom.name} ({uom.symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.uomId && (
                  <p className="text-[11px] text-destructive flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {formErrors.uomId}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Pricing & Valuation */}
          <div className="space-y-3.5 pt-2 border-t border-border/40">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <IndianRupee className="h-3.5 w-3.5" />
              Pricing & Valuation
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="form-cost-price" className="text-xs font-medium">
                  Cost Price (₹)
                </Label>
                <Input
                  id="form-cost-price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.costPrice}
                  onChange={(e) => handleInputChange('costPrice', e.target.value)}
                  className={formErrors.costPrice ? 'border-destructive' : ''}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="form-selling-price" className="text-xs font-medium">
                  Selling Price (₹)
                </Label>
                <Input
                  id="form-selling-price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.sellingPrice}
                  onChange={(e) => handleInputChange('sellingPrice', e.target.value)}
                  className={formErrors.sellingPrice ? 'border-destructive' : ''}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="form-hsn-code" className="text-xs font-medium">
                  HSN / SAC Code
                </Label>
                <Input
                  id="form-hsn-code"
                  placeholder="e.g. 8471"
                  value={formData.hsnCode}
                  onChange={(e) => handleInputChange('hsnCode', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Stock Control & Lifecycle */}
          <div className="space-y-3.5 pt-2 border-t border-border/40">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              Inventory & Lifecycle
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="form-reorder-level" className="text-xs font-medium">
                  Low Stock Reorder Alert Level
                </Label>
                <Input
                  id="form-reorder-level"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="10"
                  value={formData.reorderLevel}
                  onChange={(e) => handleInputChange('reorderLevel', e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  Trigger warning when stock drops to or below this threshold.
                </p>
              </div>

              <div className="flex flex-col justify-center space-y-2 p-3 rounded-xl bg-muted/40 border border-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="form-is-stocked" className="text-xs font-medium cursor-pointer">
                      Track Inventory Stock
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Maintain live balance across warehouses.
                    </p>
                  </div>
                  <Switch
                    id="form-is-stocked"
                    checked={formData.isStocked}
                    onCheckedChange={(checked) => handleInputChange('isStocked', checked)}
                  />
                </div>
              </div>
            </div>

            {isEdit && (
              <div className="p-3.5 rounded-xl bg-muted/40 border border-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="form-is-active" className="text-xs font-semibold cursor-pointer">
                      Active Catalog Status
                    </Label>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {formData.isActive
                        ? 'Product is active and open for transactions.'
                        : 'Product is discontinued and prevented from new sales.'}
                    </p>
                  </div>
                  <Switch
                    id="form-is-active"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5 pt-1">
              <Label htmlFor="form-prod-desc" className="text-xs font-medium">
                Description & Specifications (Optional)
              </Label>
              <textarea
                id="form-prod-desc"
                rows={2}
                placeholder="Enter specifications, manufacturer details, or usage notes..."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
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
                  Saving...
                </>
              ) : isEdit ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create Product
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
