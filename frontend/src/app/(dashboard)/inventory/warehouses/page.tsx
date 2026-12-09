import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function WarehousesPage() {
  return (
    <HorizonModuleView
      title="Warehouses"
      description="Manage storage facilities, bin locations, capacity, and regional stock hubs."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      apiEndpoint="/inventory/warehouses"
      readOnly
      statuses={['ACTIVE', 'MAINTENANCE']}
      columnsLabels={['Code', 'Warehouse Name', 'Manager', 'City / Capacity']}
      initialRows={[
        { id: '1', code: 'WH-MUM', title: 'Mumbai Central Warehouse', owner: 'Vikram Mehta', meta: 'Mumbai · 84% utilized', status: 'ACTIVE' },
        { id: '2', code: 'WH-BLR', title: 'Bengaluru Tech Hub', owner: 'Sneha Patel', meta: 'Bengaluru · 62% utilized', status: 'ACTIVE' },
      ]}
    />
  );
}
