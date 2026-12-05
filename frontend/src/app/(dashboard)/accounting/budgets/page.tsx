import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function BudgetsPage() {
  return (
    <HorizonModuleView
      title="Budgets"
      description="Departmental cost-center budgets vs. actual spend tracking for FY 2026–27."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      createLabel="New budget"
      statuses={['ON_TRACK', 'NEAR_LIMIT', 'EXCEEDED']}
      columnsLabels={['Budget #', 'Cost Center', 'Owner', 'Actual / Budget']}
      initialRows={[
        { id: '1', code: 'BDG-ENG', title: 'Engineering & Cloud Infra', owner: 'CTO Office', meta: '₹12.4L / ₹18.0L (69%)', status: 'ON_TRACK' },
        { id: '2', code: 'BDG-MKT', title: 'Field Sales & Events', owner: 'Growth Team', meta: '₹7.4L / ₹8.0L (92%)', status: 'NEAR_LIMIT' },
      ]}
    />
  );
}
