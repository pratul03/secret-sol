import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MaintenancePage() {
  return (
    <HorizonModuleView
      title="Maintenance"
      description="Preventive maintenance schedules, recurring AMC visits, and upcoming service due dates."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="New plan"
      statuses={['DUE_SOON', 'COMPLETED', 'OVERDUE']}
      columnsLabels={['Plan #', 'Maintenance Plan', 'Asset / Site', 'Next Due']}
      initialRows={[
        { id: '1', code: 'MNT-201', title: 'Quarterly Chiller Filter & Seal Check', owner: 'Meridian Unit 2', meta: 'Every 90 days · Dec 28', status: 'DUE_SOON' },
        { id: '2', code: 'MNT-202', title: 'Annual PLC Firmware & Calibration', owner: 'Tata Taloja', meta: 'Every 365 days · Jan 12', status: 'COMPLETED' },
      ]}
    />
  );
}
