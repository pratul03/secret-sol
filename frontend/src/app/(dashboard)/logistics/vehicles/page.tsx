import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function VehiclesPage() {
  return (
    <HorizonModuleView
      title="Vehicles"
      description="Company fleet register, payload capacity, insurance, and fitness validity."
      moduleLabel="Logistics"
      moduleHref="/logistics/shipments"
      createLabel="Add vehicle"
      statuses={['AVAILABLE', 'ON_TRIP', 'MAINTENANCE']}
      columnsLabels={['Reg #', 'Vehicle Model', 'Hub', 'Capacity / Status']}
      initialRows={[
        { id: '1', code: 'MH-04-AB-1122', title: 'Tata Ace Gold 1.5T', owner: 'Mumbai Central WH', meta: '1,500 kg · Insured', status: 'ON_TRIP' },
        { id: '2', code: 'KA-01-CD-4410', title: 'Eicher Pro 2049 4T', owner: 'Bengaluru Hub', meta: '4,000 kg · Insured', status: 'AVAILABLE' },
      ]}
    />
  );
}
