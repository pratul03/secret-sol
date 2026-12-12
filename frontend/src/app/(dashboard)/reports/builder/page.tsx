import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ReportBuilderPage() {
  return (
    <HorizonModuleView
      title="Report builder"
      description="Create custom cross-module datasets, saved filters, and exportable views."
      moduleLabel="Reports"
      moduleHref="/analytics/overview"
      createLabel="New report"
      statuses={['PUBLISHED', 'DRAFT']}
      columnsLabels={['Report #', 'Report Name', 'Data Source', 'Last Run']}
      initialRows={[
        { id: '1', code: 'RPT-101', title: 'Monthly GST Sales Register', owner: 'Sales + Taxes', meta: 'Ran 2 hours ago', status: 'PUBLISHED' },
        { id: '2', code: 'RPT-102', title: 'Department Payroll Cost Breakdown', owner: 'HRMS + Finance', meta: 'Ran yesterday', status: 'PUBLISHED' },
      ]}
    />
  );
}
