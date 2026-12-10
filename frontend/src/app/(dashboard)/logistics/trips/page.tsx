import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TripsPage() {
  return (
    <HorizonModuleView
      title="Trips"
      description="Multi-stop dispatch trips, route manifests, and live transit status."
      moduleLabel="Logistics"
      moduleHref="/logistics/shipments"
      createLabel="New trip"
      statuses={['IN_TRANSIT', 'COMPLETED', 'PLANNED']}
      columnsLabels={['Trip #', 'Route', 'Driver / Vehicle', 'Stops / ETA']}
      initialRows={[
        { id: '1', code: 'TRP-301', title: 'Mumbai WH → Pune → Satara', owner: 'Ramesh Yadav · MH-04-AB-1122', meta: '3 stops · ETA 5:30 PM', status: 'IN_TRANSIT' },
        { id: '2', code: 'TRP-302', title: 'Bengaluru Hub → Whitefield', owner: 'Suresh Kumar · KA-01-CD-4410', meta: '2 stops · Completed', status: 'COMPLETED' },
      ]}
    />
  );
}
