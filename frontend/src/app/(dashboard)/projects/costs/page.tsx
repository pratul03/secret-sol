import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ProjectCostsPage() {
  return (
    <HorizonModuleView
      title="Project costs"
      description="Budget vs. actual labor, materials, and expense profitability per project."
      moduleLabel="Projects"
      moduleHref="/projects"
      readOnly
      statuses={['PROFITABLE', 'ON_BUDGET', 'OVER_BUDGET']}
      columnsLabels={['Project #', 'Project Name', 'Budget', 'Actual Cost / Margin']}
      initialRows={[
        { id: '1', code: 'PRJ-001', title: 'Tata Enterprise Rollout', owner: '₹12,00,000', meta: '₹7,40,000 · 38% margin', status: 'PROFITABLE' },
        { id: '2', code: 'PRJ-002', title: 'Reliance POS Integration', owner: '₹5,50,000', meta: '₹4,90,000 · 11% margin', status: 'ON_BUDGET' },
      ]}
    />
  );
}
