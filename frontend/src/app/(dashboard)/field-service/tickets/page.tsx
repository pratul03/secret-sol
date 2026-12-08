import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SupportTicketsPage() {
  return (
    <HorizonModuleView
      title="Support tickets"
      description="Customer service requests, priority triage, and escalation queues."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="New ticket"
      statuses={['OPEN', 'IN_PROGRESS', 'RESOLVED']}
      columnsLabels={['Ticket #', 'Issue', 'Customer', 'Priority / SLA']}
      initialRows={[
        { id: '1', code: 'TKT-401', title: 'Compressor pressure drop alarm', owner: 'Meridian Textiles', meta: 'High · 2h remaining', status: 'IN_PROGRESS' },
        { id: '2', code: 'TKT-402', title: 'Sensor calibration certificate copy', owner: 'Infosys BPO', meta: 'Normal · 18h remaining', status: 'OPEN' },
      ]}
    />
  );
}
