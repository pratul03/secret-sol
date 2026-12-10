import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function DriversPage() {
  return (
    <HorizonModuleView
      title="Drivers"
      description="Fleet driver directory, license expiries, and active trip assignments."
      moduleLabel="Logistics"
      moduleHref="/logistics/shipments"
      createLabel="Add driver"
      statuses={['ON_TRIP', 'AVAILABLE', 'OFF_DUTY']}
      columnsLabels={['ID', 'Driver Name', 'Hub', 'License / Phone']}
      initialRows={[
        { id: '1', code: 'DRV-101', title: 'Ramesh Yadav', owner: 'Mumbai Central WH', meta: 'HMV · +91 98201 11223', status: 'ON_TRIP' },
        { id: '2', code: 'DRV-102', title: 'Suresh Kumar', owner: 'Bengaluru Hub', meta: 'LMV-TR · +91 99001 44556', status: 'AVAILABLE' },
      ]}
    />
  );
}
