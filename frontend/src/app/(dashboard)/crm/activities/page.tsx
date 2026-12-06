import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ActivitiesPage() {
  return (
    <HorizonModuleView
      title="Activities"
      description="Logged calls, client meetings, demos, and follow-up reminders across the sales team."
      moduleLabel="CRM"
      moduleHref="/crm/leads"
      apiEndpoint="/crm/activities"
      readOnly
      statuses={['SCHEDULED', 'COMPLETED', 'OVERDUE']}
      columnsLabels={['Activity #', 'Subject', 'Assigned To', 'Type / Time']}
      initialRows={[
        { id: '1', code: 'ACT-101', title: 'Q1 ERP Discovery Call · Tata', owner: 'Aditya Roy', meta: 'Call · Today 3:00 PM', status: 'SCHEDULED' },
        { id: '2', code: 'ACT-102', title: 'On-site Demo · Reliance Warehouse', owner: 'Sneha Patel', meta: 'Meeting · Yesterday', status: 'COMPLETED' },
        { id: '3', code: 'ACT-103', title: 'Send revised SLA terms', owner: 'Rahul Verma', meta: 'Task · Dec 26', status: 'OVERDUE' },
      ]}
    />
  );
}
