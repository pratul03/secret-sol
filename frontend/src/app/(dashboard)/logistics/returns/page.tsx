import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ReturnPickupsPage() {
  return (
    <HorizonModuleView
      title="Return pickups"
      description="Reverse logistics pickups for customer RMAs and defective replacements."
      moduleLabel="Logistics"
      moduleHref="/logistics/shipments"
      createLabel="Schedule pickup"
      statuses={['SCHEDULED', 'PICKED_UP', 'RECEIVED']}
      columnsLabels={['Pickup #', 'Customer / RMA', 'Driver', 'Pickup Window']}
      initialRows={[
        { id: '1', code: 'RPK-101', title: 'RMA-101 · Infosys Limited', owner: 'Suresh Kumar', meta: 'Dec 28 · 11:00 AM', status: 'SCHEDULED' },
      ]}
    />
  );
}
