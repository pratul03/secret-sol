import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ScheduledReportsPage() {
  return (
    <HorizonModuleView
      title="Scheduled reports"
      description="Automated weekly and monthly email delivery of financial and operational reports."
      moduleLabel="Reports"
      moduleHref="/analytics/overview"
      createLabel="Schedule report"
      statuses={['ACTIVE', 'PAUSED']}
      columnsLabels={['Job #', 'Report', 'Recipients', 'Cadence']}
      initialRows={[
        { id: '1', code: 'SCH-01', title: 'Executive Weekly Pulse', owner: 'admin@solerp.io', meta: 'Every Monday · 8:00 AM', status: 'ACTIVE' },
        { id: '2', code: 'SCH-02', title: 'Monthly Receivables Aging', owner: 'finance@solerp.io', meta: '1st of month · 9:00 AM', status: 'ACTIVE' },
      ]}
    />
  );
}
