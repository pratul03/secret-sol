import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function FieldSchedulePage() {
  return (
    <HorizonModuleView
      title="Schedule"
      description="Technician shift slots, route assignments, and upcoming preventive visits."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="Schedule visit"
      statuses={['SCHEDULED', 'IN_PROGRESS', 'COMPLETED']}
      columnsLabels={['Slot #', 'Customer & Site', 'Engineer', 'Window']}
      initialRows={[
        { id: '1', code: 'SCH-101', title: 'Meridian Textiles · Chiller Unit', owner: 'Arjun Das', meta: 'Dec 27 · 10:30 AM', status: 'IN_PROGRESS' },
        { id: '2', code: 'SCH-102', title: 'Tata Steel · PLC Calibration', owner: 'Vikram Nair', meta: 'Dec 27 · 02:00 PM', status: 'SCHEDULED' },
      ]}
    />
  );
}
