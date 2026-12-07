import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function InspectionsPage() {
  return (
    <HorizonModuleView
      title="Inspections"
      description="Safety checklists, pressure/leakage tests, and field compliance audits."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="New inspection"
      statuses={['PASSED', 'PENDING', 'FAILED']}
      columnsLabels={['Inspect #', 'Checklist', 'Inspector', 'Score / Date']}
      initialRows={[
        { id: '1', code: 'INS-301', title: 'Chiller Pressure & Leak Verification', owner: 'Arjun Das', meta: '100% · Dec 26', status: 'PASSED' },
        { id: '2', code: 'INS-302', title: 'Cold-Room Thermal Compliance', owner: 'Vikram Nair', meta: 'Pending sign-off', status: 'PENDING' },
      ]}
    />
  );
}
