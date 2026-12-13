import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function BranchesSettingsPage() {
  return (
    <HorizonModuleView
      title="Branches"
      description="Manage company offices, GSTIN locations, and regional warehouses."
      moduleLabel="Settings"
      moduleHref="/settings"
      apiEndpoint="/company/branches"
      readOnly
      statuses={['HQ', 'ACTIVE']}
      columnsLabels={['Code', 'Branch Name', 'City / State', 'GSTIN']}
      initialRows={[
        { id: '1', code: 'BR-HQ', title: 'Mumbai Headquarters', owner: 'Mumbai, Maharashtra', meta: '27AAACB1234F1Z5', status: 'HQ' },
        { id: '2', code: 'BR-BLR', title: 'Bengaluru Tech Hub', owner: 'Bengaluru, Karnataka', meta: '29AAACB1234F1Z1', status: 'ACTIVE' },
      ]}
    />
  );
}
