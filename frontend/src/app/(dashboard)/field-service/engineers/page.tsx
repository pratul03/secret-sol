import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function EngineersPage() {
  return (
    <HorizonModuleView
      title="Engineers"
      description="Field technician directory, certifications, active zones, and utilization."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="Add engineer"
      statuses={['ON_DUTY', 'AVAILABLE', 'ON_LEAVE']}
      columnsLabels={['Emp #', 'Engineer Name', 'Zone', 'Specialization']}
      initialRows={[
        { id: '1', code: 'ENG-101', title: 'Arjun Das', owner: 'Hyderabad South', meta: 'HVAC & Chillers · 4 jobs', status: 'ON_DUTY' },
        { id: '2', code: 'ENG-102', title: 'Vikram Nair', owner: 'Mumbai West', meta: 'PLC & Automation · 2 jobs', status: 'AVAILABLE' },
      ]}
    />
  );
}
