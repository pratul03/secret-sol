import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MrpPage() {
  return (
    <HorizonModuleView
      title="Material planning"
      description="MRP demand explosion, raw material shortages, and auto-suggested POs."
      moduleLabel="Manufacturing"
      moduleHref="/manufacturing/orders"
      createLabel="Run MRP"
      statuses={['SHORTAGE', 'SUFFICIENT', 'ORDERED']}
      columnsLabels={['SKU', 'Raw Material', 'Required / On Hand', 'Suggested Action']}
      initialRows={[
        { id: '1', code: 'RM-COP-2', title: 'Copper Coil 2mm', owner: 'Need 80 · Have 32', meta: 'Create PO for 48 units', status: 'SHORTAGE' },
        { id: '2', code: 'RM-VLV-4', title: 'Brass Expansion Valve', owner: 'Need 24 · Have 60', meta: 'Stock sufficient', status: 'SUFFICIENT' },
      ]}
    />
  );
}
