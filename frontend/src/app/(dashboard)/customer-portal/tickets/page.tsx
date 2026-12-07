import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CustomerTicketsPage() {
  return (
    <HorizonModuleView
      title="My tickets"
      description="Customer-submitted support tickets and live resolution updates."
      moduleLabel="Customer portal"
      moduleHref="/customer-portal"
      createLabel="Raise ticket"
      statuses={['IN_PROGRESS', 'OPEN', 'RESOLVED']}
      columnsLabels={['Ticket #', 'Subject', 'Assigned Engineer', 'Last Updated']}
      initialRows={[
        { id: '1', code: 'TKT-401', title: 'Chiller compressor pressure drop alarm', owner: 'Arjun Das', meta: 'Updated 20 mins ago', status: 'IN_PROGRESS' },
        { id: '2', code: 'TKT-389', title: 'Request annual AMC renewal quote', owner: 'Aditya Roy', meta: 'Resolved Dec 22', status: 'RESOLVED' },
      ]}
    />
  );
}
