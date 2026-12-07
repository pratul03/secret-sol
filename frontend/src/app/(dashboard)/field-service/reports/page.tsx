import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ServiceReportsPage() {
  return (
    <HorizonModuleView
      title="Service reports"
      description="Signed field service completion reports, parts used, and customer feedback."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="New report"
      statuses={['SIGNED', 'DRAFT', 'SENT']}
      columnsLabels={['Report #', 'Work Order', 'Customer', 'Sign-off']}
      initialRows={[
        { id: '1', code: 'FSR-501', title: 'WO-1101 · Seal Replacement Report', owner: 'Meridian Textiles', meta: 'Signed by Plant Head', status: 'SIGNED' },
        { id: '2', code: 'FSR-502', title: 'WO-1098 · Sensor Swap Report', owner: 'Reliance Hub', meta: 'Emailed to client', status: 'SENT' },
      ]}
    />
  );
}
