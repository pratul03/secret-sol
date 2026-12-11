import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MilestonesPage() {
  return (
    <HorizonModuleView
      title="Milestones"
      description="Key project delivery gates, billing milestones, and client sign-offs."
      moduleLabel="Projects"
      moduleHref="/projects"
      createLabel="New milestone"
      statuses={['ON_TRACK', 'COMPLETED', 'AT_RISK']}
      columnsLabels={['MS #', 'Milestone', 'Project', 'Target Date']}
      initialRows={[
        { id: '1', code: 'MS-101', title: 'Phase 1 Go-Live & Payroll Cutover', owner: 'Tata Enterprise Rollout', meta: 'Dec 31, 2026', status: 'ON_TRACK' },
        { id: '2', code: 'MS-102', title: 'UAT & Data Migration Sign-off', owner: 'Reliance POS', meta: 'Dec 20, 2026', status: 'COMPLETED' },
      ]}
    />
  );
}
