import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function FixedAssetsPage() {
  return (
    <HorizonModuleView
      title="Fixed assets"
      description="Capital asset register, WDV/SLM depreciation schedules, and book values."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      createLabel="Add asset"
      statuses={['ACTIVE', 'DEPRECIATED', 'DISPOSED']}
      columnsLabels={['Asset #', 'Asset Name', 'Location', 'Book Value']}
      initialRows={[
        { id: '1', code: 'FA-101', title: 'CNC Milling Machine HMC-500', owner: 'Mumbai Plant', meta: '₹18,50,000 (SLM 10%)', status: 'ACTIVE' },
        { id: '2', code: 'FA-102', title: 'Dell PowerEdge Server Cluster', owner: 'HQ Server Room', meta: '₹4,20,000 (WDV 40%)', status: 'ACTIVE' },
      ]}
    />
  );
}
