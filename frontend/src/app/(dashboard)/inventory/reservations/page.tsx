import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ReservationsPage() {
  return (
    <HorizonModuleView
      title="Reservations"
      description="Stock allocated to confirmed sales orders and active production runs."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      createLabel="Reserve stock"
      statuses={['RESERVED', 'RELEASED', 'FULFILLED']}
      columnsLabels={['Res #', 'Product', 'Linked Order', 'Quantity']}
      initialRows={[
        { id: '1', code: 'RES-301', title: 'Industrial Chiller Valve Kit', owner: 'SO-2026-0001', meta: '12 units · Mumbai WH', status: 'RESERVED' },
        { id: '2', code: 'RES-302', title: 'Siemens PLC Module S7', owner: 'PRD-2026-014', meta: '6 units · Bengaluru WH', status: 'RESERVED' },
      ]}
    />
  );
}
