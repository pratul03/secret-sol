'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Boxes,
  Plus,
  Loader2,
  Sparkles,
  Package,
  IndianRupee,
  Layers,
  Barcode,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import {
  useProducts,
  useCategories,
  useUoms,
  useCreateProduct,
} from '@/queries/inventory.queries';
import { ProductItem } from '@/types/modules.types';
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

interface ProductFormData {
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
}

const INITIAL_FORM_DATA: ProductFormData = {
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
};

export default function ProductsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [formData, setFormData] = React.useState<ProductFormData>(INITIAL_FORM_DATA);
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({});

  const { data, isLoading, refetch } = useProducts({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const { data: categories = [] } = useCategories();
  const { data: uoms = [] } = useUoms();
  const createProductMutation = useCreateProduct();

  // Set default UOM when dialog opens or UOMs load
  React.useEffect(() => {
    if (uoms.length > 0 && !formData.uomId) {
      const defaultUom = uoms.find((u) => u.isDefault) || uoms[0];
      if (defaultUom) {
        setFormData((prev) => ({ ...prev, uomId: defaultUom.id }));
      }
    }
  }, [uoms, formData.uomId]);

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

  const handleOpenAddModal = () => {
    const defaultUom = uoms.find((u) => u.isDefault) || uoms[0];
    setFormData({
      ...INITIAL_FORM_DATA,
      uomId: defaultUom ? defaultUom.id : '',
    });
    setFormErrors({});
    setIsAddOpen(true);
  };

  const handleInputChange = (field: keyof ProductFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Product name is required';
    }

    if (!formData.sku.trim()) {
      errors.sku = 'SKU / Item code is required';
    }

    if (!formData.uomId) {
      errors.uomId = 'Unit of measurement is required';
    }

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

    if (!validateForm()) {
      toast.error('Please review the form errors before saving.');
      return;
    }

    // Determine final UOM ID (fallback to first available if none selected)
    const effectiveUomId = formData.uomId || uoms[0]?.id;
    if (!effectiveUomId) {
      toast.error('No Unit of Measurement available. Please create a UOM first.');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      sku: formData.sku.trim().toUpperCase(),
      uomId: effectiveUomId,
      categoryId:
        formData.categoryId && formData.categoryId !== 'none'
          ? formData.categoryId
          : undefined,
      costPrice: formData.costPrice ? parseFloat(formData.costPrice) : 0,
      sellingPrice: formData.sellingPrice ? parseFloat(formData.sellingPrice) : 0,
      reorderLevel: formData.reorderLevel ? parseFloat(formData.reorderLevel) : 0,
      barcode: formData.barcode.trim() || undefined,
      hsnCode: formData.hsnCode.trim() || undefined,
      description: formData.description.trim() || undefined,
      isStocked: formData.isStocked,
    };

    try {
      await createProductMutation.mutateAsync(payload);
      toast.success(`Product "${payload.name}" created successfully!`);
      setIsAddOpen(false);
      setFormData(INITIAL_FORM_DATA);
      refetch();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to create product. Please verify your inputs.';
      toast.error(msg);
    }
  };

  const columns = React.useMemo<ColumnDef<ProductItem, unknown>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'SKU / Code',
        cell: ({ row }) => {
          const skuCode = (row.original as any).sku || row.original.code || 'SKU-001';
          return (
            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
              {typeof skuCode === 'string' ? skuCode : 'SKU-001'}
            </span>
          );
        },
      },
      {
        accessorKey: 'name',
        header: 'Product Name',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {typeof row.original.name === 'string' ? row.original.name : 'Cloud Platform License'}
          </span>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ row }) => {
          const rawCat = (row.original as any).category;
          const catName =
            typeof rawCat === 'object' && rawCat !== null
              ? rawCat.name || rawCat.code || 'General'
              : typeof rawCat === 'string' && rawCat.trim()
              ? rawCat
              : 'General';
          return (
            <span className="text-xs px-2 py-0.5 rounded bg-secondary font-medium">
              {catName}
            </span>
          );
        },
      },
      {
        accessorKey: 'sellingPrice',
        header: 'Selling Price',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{Number(row.original.sellingPrice ?? 15000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'currentStock',
        header: 'Current Stock',
        cell: ({ row }) => {
          const rawUom = (row.original as any).uom;
          const unitStr =
            typeof rawUom === 'object' && rawUom !== null
              ? rawUom.symbol || rawUom.name || 'Units'
              : typeof row.original.unit === 'string'
              ? row.original.unit
              : 'Units';
          return (
            <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              {Number(row.original.currentStock ?? 100)} {unitStr}
            </span>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const st =
            typeof row.original.status === 'string'
              ? row.original.status
              : (row.original as any).isActive !== false
              ? 'ACTIVE'
              : 'INACTIVE';
          return <StatusBadge status={st} />;
        },
      },
    ],
    [],
  );

  const productsList = data?.data || [];
  const totalCount = data?.total ?? productsList.length;

  return (
    <PageShell
      title="Product Catalog & Inventory"
      description="Track inventory valuation, stock on hand across warehouses, and reorder levels."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Inventory', href: '/inventory/products' },
        { label: 'Products' },
      ]}
      actions={
        <Button onClick={handleOpenAddModal} className="gap-2 shadow-xs cursor-pointer">
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={productsList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search products by SKU or name..."
        onRefresh={() => refetch()}
        emptyMessage="No products found in inventory"
      />

      {/* Add Product Modal Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl border-border bg-card shadow-2xl">
          <DialogHeader className="pb-4 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold tracking-tight">
                  Add New Product
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Create a new product item with SKU, category classification, and pricing.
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
                  <Label htmlFor="prod-name" className="text-xs font-medium">
                    Product Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="prod-name"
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
                    <Label htmlFor="prod-sku" className="text-xs font-medium">
                      SKU / Item Code <span className="text-destructive">*</span>
                    </Label>
                    <button
                      type="button"
                      onClick={handleGenerateSku}
                      className="text-[11px] text-primary hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="h-3 w-3" />
                      Generate
                    </button>
                  </div>
                  <Input
                    id="prod-sku"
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
                  <Label htmlFor="prod-barcode" className="text-xs font-medium">
                    Barcode / EAN (Optional)
                  </Label>
                  <Input
                    id="prod-barcode"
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

            {/* Section 2: Pricing & GST */}
            <div className="space-y-3.5 pt-2 border-t border-border/40">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <IndianRupee className="h-3.5 w-3.5" />
                Pricing & Valuation
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="cost-price" className="text-xs font-medium">
                    Cost Price (₹)
                  </Label>
                  <Input
                    id="cost-price"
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
                  <Label htmlFor="selling-price" className="text-xs font-medium">
                    Selling Price (₹)
                  </Label>
                  <Input
                    id="selling-price"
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
                  <Label htmlFor="hsn-code" className="text-xs font-medium">
                    HSN / SAC Code
                  </Label>
                  <Input
                    id="hsn-code"
                    placeholder="e.g. 8471"
                    value={formData.hsnCode}
                    onChange={(e) => handleInputChange('hsnCode', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Stock Control & Inventory Tracking */}
            <div className="space-y-3.5 pt-2 border-t border-border/40">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                Inventory Controls
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="reorder-level" className="text-xs font-medium">
                    Low Stock Reorder Alert Level
                  </Label>
                  <Input
                    id="reorder-level"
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
                    <Label htmlFor="is-stocked" className="text-xs font-medium cursor-pointer">
                      Track Inventory Stock
                    </Label>
                    <Switch
                      id="is-stocked"
                      checked={formData.isStocked}
                      onCheckedChange={(checked) => handleInputChange('isStocked', checked)}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Maintain real-time on-hand stock and warehouse movements.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <Label htmlFor="prod-desc" className="text-xs font-medium">
                  Description & Specifications (Optional)
                </Label>
                <textarea
                  id="prod-desc"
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
                onClick={() => setIsAddOpen(false)}
                disabled={createProductMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createProductMutation.isPending}
                className="gap-2 cursor-pointer"
              >
                {createProductMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Product...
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
    </PageShell>
  );
}
