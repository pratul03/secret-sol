import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function InventoryReturnsPage() {
  return (
    <HorizonModuleView
      title="Returns"
      description="Customer RMA returns, vendor rejections, and quarantine stock dispositions."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      createLabel="New return"
      statuses={['INSPECTING', 'RESTOCKED', 'SCRAPPED']}
      columnsLabels={['RMA #', 'Product', 'Party', 'Qty / Reason']}
      initialRows={[
        { id: '1', code: 'RMA-101', title: 'Pressure Gauge 0–40 Bar', owner: 'Infosys Limited', meta: '2 units · Calibration', status: 'INSPECTING' },
        { id: '2', code: 'RMA-102', title: 'Brass Compression Fitting', owner: 'Reliance Industrial', meta: '10 units · Wrong size', status: 'RESTOCKED' },
      ]}
    />
  );
}
