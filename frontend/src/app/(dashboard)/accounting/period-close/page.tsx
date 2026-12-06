import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function PeriodClosePage() {
  return (
    <HorizonModuleView
      title="Period close"
      description="Lock accounting periods, verify trial balance, and prevent backdated postings."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      createLabel="Close period"
      statuses={['OPEN', 'LOCKED']}
      columnsLabels={['Period', 'Fiscal Month', 'Closed By', 'Lock Date']}
      initialRows={[
        { id: '1', code: 'FY26-NOV', title: 'November 2026', owner: 'Pratul Makar', meta: 'Locked Dec 05, 2026', status: 'LOCKED' },
        { id: '2', code: 'FY26-DEC', title: 'December 2026', owner: 'Finance Team', meta: 'Open for postings', status: 'OPEN' },
      ]}
    />
  );
}
