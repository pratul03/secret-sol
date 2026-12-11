import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TimesheetsPage() {
  return (
    <HorizonModuleView
      title="Timesheets"
      description="Billable and internal hours logged by team members across client projects."
      moduleLabel="Projects"
      moduleHref="/projects"
      createLabel="Log hours"
      statuses={['SUBMITTED', 'APPROVED', 'BILLED']}
      columnsLabels={['Log #', 'Project / Task', 'Employee', 'Hours / Billable']}
      initialRows={[
        { id: '1', code: 'TS-401', title: 'Tata Rollout · API Integration', owner: 'Aditya Roy', meta: '32.5 hrs · Billable', status: 'APPROVED' },
        { id: '2', code: 'TS-402', title: 'Reliance POS · UAT Support', owner: 'Sneha Patel', meta: '18.0 hrs · Billable', status: 'SUBMITTED' },
      ]}
    />
  );
}
