import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function BatchesPage() {
  return (
    <HorizonModuleView
      title="Batches"
      description="Lot and batch tracking with manufacturing dates, expiry alerts, and FIFO control."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      createLabel="New batch"
      statuses={['ACTIVE', 'EXPIRING_SOON', 'DEPLETED']}
      columnsLabels={['Batch #', 'Item', 'Warehouse', 'Qty / Expiry']}
      initialRows={[
        { id: '1', code: 'BCH-2611-A', title: 'Refrigerant Gas R410A', owner: 'Mumbai Central WH', meta: '42 cylinders · Exp Nov 2027', status: 'ACTIVE' },
        { id: '2', code: 'BCH-2512-C', title: 'Thermal Paste Industrial', owner: 'Bengaluru Hub', meta: '8 packs · Exp Jan 2027', status: 'EXPIRING_SOON' },
      ]}
    />
  );
}
