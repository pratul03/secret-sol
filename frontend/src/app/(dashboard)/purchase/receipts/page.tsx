import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function GoodsReceiptsPage() {
  return (
    <HorizonModuleView
      title="Goods receipts"
      description="Record inward stock deliveries (GRN) against purchase orders and inspect quality."
      moduleLabel="Purchasing"
      moduleHref="/purchase/orders"
      apiEndpoint="/purchase/grn"
      readOnly
      statuses={['RECEIVED', 'PARTIAL', 'INSPECTING']}
      columnsLabels={['GRN #', 'Purchase Order', 'Supplier', 'Warehouse / Qty']}
      initialRows={[
        { id: '1', code: 'GRN-2026-019', title: 'PO-2026-0012 · Server Rack Upgrade', owner: 'Dell India', meta: 'Mumbai Central WH · 100%', status: 'RECEIVED' },
        { id: '2', code: 'GRN-2026-020', title: 'PO-2026-0015 · Copper Coils', owner: 'Reliance Industrial', meta: 'Bengaluru Hub · 40/50', status: 'PARTIAL' },
      ]}
    />
  );
}
