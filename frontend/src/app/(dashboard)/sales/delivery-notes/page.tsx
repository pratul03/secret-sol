import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function DeliveryNotesPage() {
  return (
    <HorizonModuleView
      title="Delivery notes"
      description="Track outward dispatches, stock deductions, and signed delivery challans."
      moduleLabel="Sales"
      moduleHref="/sales/orders"
      apiEndpoint="/sales/deliveries"
      readOnly
      statuses={['DISPATCHED', 'DELIVERED', 'PENDING']}
      columnsLabels={['Challan #', 'Customer / Order', 'Warehouse', 'Dispatch Date']}
      initialRows={[
        { id: '1', code: 'DN-2026-018', title: 'Tata Enterprise · SO-2026-0001', owner: 'Mumbai Central WH', meta: 'Dec 26, 2026 · 24 Units', status: 'DELIVERED' },
        { id: '2', code: 'DN-2026-019', title: 'HCL Technologies · SO-2026-0002', owner: 'Bengaluru Hub', meta: 'Dec 27, 2026 · 12 Units', status: 'DISPATCHED' },
      ]}
    />
  );
}
