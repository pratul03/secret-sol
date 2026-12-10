import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function QualityChecksPage() {
  return (
    <HorizonModuleView
      title="Quality checks"
      description="In-process and finished-goods QC inspections, tolerances, and pass/fail logs."
      moduleLabel="Manufacturing"
      moduleHref="/manufacturing/orders"
      createLabel="Log QC check"
      statuses={['PASSED', 'PENDING', 'FAILED']}
      columnsLabels={['QC #', 'Production Order / Batch', 'Inspector', 'Result']}
      initialRows={[
        { id: '1', code: 'QC-801', title: 'PRD-2026-014 · Hydrostatic Test', owner: 'Vikram Mehta', meta: 'Zero leaks · 28 Bar', status: 'PASSED' },
        { id: '2', code: 'QC-802', title: 'PRD-2026-015 · Electrical Insulation', owner: 'Quality Lab', meta: 'Scheduled today', status: 'PENDING' },
      ]}
    />
  );
}
