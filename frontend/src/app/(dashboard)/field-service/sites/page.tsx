import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SitesPage() {
  return (
    <HorizonModuleView
      title="Sites"
      description="Registered customer plant locations, GPS coordinates, and site contacts."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="Add site"
      statuses={['ACTIVE', 'MAINTENANCE', 'INACTIVE']}
      columnsLabels={['Site #', 'Site Name', 'Account', 'City / Zone']}
      initialRows={[
        { id: '1', code: 'SIT-101', title: 'Jeedimetla Plant Unit 2', owner: 'Meridian Textiles', meta: 'Hyderabad · South Zone', status: 'ACTIVE' },
        { id: '2', code: 'SIT-102', title: 'Taloja MIDC Facility', owner: 'Tata Steel Processing', meta: 'Mumbai · West Zone', status: 'ACTIVE' },
      ]}
    />
  );
}
