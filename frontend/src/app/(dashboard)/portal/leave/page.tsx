import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MyLeavePage() {
  return (
    <HorizonModuleView
      title="My leave"
      description="View personal leave balances and submit time-off requests."
      moduleLabel="Portals"
      moduleHref="/portal"
      createLabel="Request leave"
      statuses={['PENDING', 'APPROVED', 'REJECTED']}
      columnsLabels={['Req #', 'Leave Type', 'Dates', 'Days']}
      initialRows={[
        { id: '1', code: 'LV-101', title: 'Casual Leave (Balance: 6)', owner: 'Jan 02 – Jan 03, 2027', meta: '2 days', status: 'PENDING' },
        { id: '2', code: 'LV-098', title: 'Privilege Leave (Balance: 14)', owner: 'Nov 10 – Nov 12, 2026', meta: '3 days', status: 'APPROVED' },
      ]}
    />
  );
}
