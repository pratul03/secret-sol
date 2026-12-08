import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function WorkOrdersPage() {
  return (
    <HorizonModuleView
      title="Work orders"
      description="End-to-end field job orders, parts consumed, checklists, and sign-offs."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      apiEndpoint="/field-service/work-orders"
      allowMutations
      createLabel="New work order"
      statuses={['IN_PROGRESS', 'SCHEDULED', 'COMPLETED', 'BLOCKED']}
      columnsLabels={['Work Order #', 'Job Summary', 'Engineer', 'Site / Window']}
      initialRows={[
        { id: '1', code: 'WO-1101', title: 'Chiller compressor seal replacement', owner: 'Arjun Das', meta: 'Meridian Textiles · Hyderabad', status: 'IN_PROGRESS' },
        { id: '2', code: 'WO-1102', title: 'Quarterly PLC calibration', owner: 'Vikram Nair', meta: 'Tata Steel · Mumbai', status: 'SCHEDULED' },
        { id: '3', code: 'WO-1103', title: 'Cold-room sensor diagnostics', owner: 'Unassigned', meta: 'Reliance Hub · Bengaluru', status: 'BLOCKED' },
      ]}
    />
  );
}
