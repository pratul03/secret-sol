import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function NumberingSettingsPage() {
  return (
    <HorizonModuleView
      title="Numbering"
      description="Gapless per-company, per-fiscal-year document numbering sequences."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="Add sequence"
      statuses={['ACTIVE']}
      columnsLabels={['Prefix', 'Document Type', 'Format Pattern', 'Next Number']}
      initialRows={[
        { id: '1', code: 'INV', title: 'GST Sales Invoice', owner: 'INV-{YYYY}-{0000}', meta: 'Next: INV-2026-0050', status: 'ACTIVE' },
        { id: '2', code: 'SO', title: 'Sales Order', owner: 'SO-{YYYY}-{0000}', meta: 'Next: SO-2026-0014', status: 'ACTIVE' },
        { id: '3', code: 'EMP', title: 'Employee Code', owner: 'EMP-{0000}', meta: 'Next: EMP-0049', status: 'ACTIVE' },
      ]}
    />
  );
}
