import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TransfersPage() {
  return (
    <HorizonModuleView
      title="Transfers"
      description="Inter-warehouse stock transfers, transit tracking, and receipt confirmations."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      createLabel="New transfer"
      statuses={['IN_TRANSIT', 'RECEIVED', 'DRAFT']}
      columnsLabels={['Transfer #', 'Route', 'Requested By', 'Items / Qty']}
      initialRows={[
        { id: '1', code: 'TRF-201', title: 'Mumbai Central → Bengaluru Hub', owner: 'Vikram Mehta', meta: 'Copper Coil 2mm · 50 units', status: 'IN_TRANSIT' },
        { id: '2', code: 'TRF-202', title: 'Bengaluru Hub → Hyderabad Site', owner: 'Arjun Das', meta: 'Compressor Seals · 18 units', status: 'RECEIVED' },
      ]}
    />
  );
}
