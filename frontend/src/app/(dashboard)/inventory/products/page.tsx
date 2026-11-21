'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Plus,
  Eye,
  SlidersHorizontal,
  Pencil,
  Ban,
  CheckCircle2,
  MoreVertical,
  Barcode,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';

import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import {
  useProducts,
  useProduct,
  useCategories,
  useUoms,
  useWarehouses,
  useCreateProduct,
  useUpdateProduct,
  useAdjustStock,
} from '@/queries/inventory.queries';
import { ProductItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ProductFormDialog, ProductFormData } from './components/ProductFormDialog';
import { StockAdjustDialog } from './components/StockAdjustDialog';
import { ProductDetailSheet } from './components/ProductDetailSheet';

export default function ProductsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  // Modals state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = React.useState(false);
  const [isViewOpen, setIsViewOpen] = React.useState(false);

  // Selected product state
  const [selectedProduct, setSelectedProduct] = React.useState<ProductItem | null>(null);

  // Queries & Mutations
  const { data, isLoading, refetch } = useProducts({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const { data: productDetail, isLoading: isLoadingDetail } = useProduct(
    selectedProduct?.id && isViewOpen ? selectedProduct.id : undefined,
  );

  const { data: categories = [] } = useCategories();
  const { data: uoms = [] } = useUoms();
  const { data: warehouses = [] } = useWarehouses();

  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const adjustStockMutation = useAdjustStock();

  // Handlers
  const handleOpenAdd = () => {
    setIsAddOpen(true);
  };

  const handleOpenView = (prod: ProductItem) => {
    setSelectedProduct(prod);
    setIsViewOpen(true);
  };

  const handleOpenEdit = (prod: ProductItem) => {
    setSelectedProduct(prod);
    setIsEditOpen(true);
  };

  const handleOpenAdjust = (prod: ProductItem) => {
    setSelectedProduct(prod);
    setIsAdjustOpen(true);
  };

  const handleToggleDiscontinue = async (prod: ProductItem) => {
    const rawProd = prod as any;
    const currentlyActive = rawProd.isActive !== false && prod.status !== 'INACTIVE';
    const nextActive = !currentlyActive;

    try {
      await updateProductMutation.mutateAsync({
        id: prod.id,
        isActive: nextActive,
      });
      toast.success(
        nextActive
          ? `Product "${prod.name}" has been reactivated.`
          : `Product "${prod.name}" has been discontinued.`,
      );
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update product status');
    }
  };

  const handleCreateSubmit = async (formData: ProductFormData) => {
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
      refetch();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || 'Failed to create product. Please verify inputs.',
      );
    }
  };

  const handleEditSubmit = async (formData: ProductFormData) => {
    if (!selectedProduct) return;

    const payload = {
      id: selectedProduct.id,
      name: formData.name.trim(),
      sku: formData.sku.trim().toUpperCase(),
      uomId: formData.uomId || undefined,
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
      isActive: formData.isActive,
    };

    try {
      await updateProductMutation.mutateAsync(payload);
      toast.success(`Product "${payload.name}" updated successfully!`);
      setIsEditOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update product.');
    }
  };

  const handleAdjustSubmit = async (params: {
    warehouseId: string;
    productId: string;
    newQuantity: number;
    reason: string;
  }) => {
    try {
      await adjustStockMutation.mutateAsync(params);
      toast.success(
        `Stock adjusted for "${selectedProduct?.name}" to ${params.newQuantity} units.`,
      );
      setIsAdjustOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to record stock adjustment.');
    }
  };

  // Table Columns with Actions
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
        cell: ({ row }) => {
          const raw = row.original as any;
          const isDiscontinued = raw.isActive === false || row.original.status === 'INACTIVE';
          return (
            <div className="flex flex-col">
              <span
                className={`font-medium ${
                  isDiscontinued ? 'text-muted-foreground line-through' : 'text-foreground'
                }`}
              >
                {typeof row.original.name === 'string'
                  ? row.original.name
                  : 'Cloud Platform License'}
              </span>
              {raw.barcode && (
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Barcode className="h-3 w-3" />
                  {raw.barcode}
                </span>
              )}
            </div>
          );
        },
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
          const qty = Number(row.original.currentStock ?? 100);
          const reorder = Number(row.original.reorderLevel ?? 10);
          const isLow = qty <= reorder;

          return (
            <div className="flex items-center gap-1.5">
              <span
                className={`text-sm font-semibold ${
                  isLow
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {qty} {unitStr}
              </span>
              {isLow && (
                <span title="Low stock threshold reached" className="text-amber-500">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const raw = row.original as any;
          const st =
            raw.isActive === false
              ? 'DISCONTINUED'
              : typeof row.original.status === 'string'
              ? row.original.status
              : 'ACTIVE';
          return <StatusBadge status={st} />;
        },
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const prod = row.original;
          const rawProd = prod as any;
          const isDiscontinued = rawProd.isActive === false || prod.status === 'INACTIVE';

          return (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs gap-1 hover:bg-secondary cursor-pointer"
                onClick={() => handleOpenView(prod)}
                title="View product specifications and stock holdings"
              >
                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="hidden sm:inline">View</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 text-xs gap-1 cursor-pointer bg-card hover:bg-secondary border-border/80"
                onClick={() => handleOpenAdjust(prod)}
                title="Adjust inventory stock count"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
                <span className="hidden sm:inline">Stock</span>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 cursor-pointer">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-lg border-border">
                  <DropdownMenuItem
                    onClick={() => handleOpenView(prod)}
                    className="cursor-pointer gap-2"
                  >
                    <Eye className="h-4 w-4 text-muted-foreground" />
                    <span>View Specifications</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => handleOpenEdit(prod)}
                    className="cursor-pointer gap-2"
                  >
                    <Pencil className="h-4 w-4 text-blue-500" />
                    <span>Edit Product Details</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => handleOpenAdjust(prod)}
                    className="cursor-pointer gap-2"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-amber-500" />
                    <span>Adjust Stock Quantity</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={() => handleToggleDiscontinue(prod)}
                    className={`cursor-pointer gap-2 ${
                      isDiscontinued
                        ? 'text-emerald-600 focus:text-emerald-600'
                        : 'text-destructive focus:text-destructive'
                    }`}
                  >
                    {isDiscontinued ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Reactivate Product</span>
                      </>
                    ) : (
                      <>
                        <Ban className="h-4 w-4" />
                        <span>Discontinue Product</span>
                      </>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [categories, uoms, warehouses],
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
        <Button onClick={handleOpenAdd} className="gap-2 shadow-xs cursor-pointer">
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

      {/* Add Product Modal */}
      <ProductFormDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        mode="add"
        categories={categories}
        uoms={uoms}
        onSubmit={handleCreateSubmit}
        isLoading={createProductMutation.isPending}
      />

      {/* Edit Product Modal */}
      <ProductFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        mode="edit"
        initialData={selectedProduct}
        categories={categories}
        uoms={uoms}
        onSubmit={handleEditSubmit}
        isLoading={updateProductMutation.isPending}
      />

      {/* Stock Adjustment Modal */}
      <StockAdjustDialog
        open={isAdjustOpen}
        onOpenChange={setIsAdjustOpen}
        product={selectedProduct}
        warehouses={warehouses}
        onSubmit={handleAdjustSubmit}
        isLoading={adjustStockMutation.isPending}
      />

      {/* View Product Specifications & Stock Sheet */}
      <ProductDetailSheet
        open={isViewOpen}
        onOpenChange={setIsViewOpen}
        product={selectedProduct}
        productDetail={productDetail}
        isLoading={isLoadingDetail}
        onOpenAdjust={handleOpenAdjust}
        onOpenEdit={handleOpenEdit}
        onToggleDiscontinue={handleToggleDiscontinue}
      />
    </PageShell>
  );
}
