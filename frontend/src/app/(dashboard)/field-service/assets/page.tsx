import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function FieldAssetsPage() {
  return (
    <HorizonModuleView
      title="Assets"
      description="Customer-installed equipment, serial numbers, warranty status, and service history."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      createLabel="Register asset"
      statuses={['OPERATIONAL', 'UNDER_SERVICE', 'DECOMMISSIONED']}
      columnsLabels={['Asset #', 'Equipment Model', 'Customer Site', 'Warranty / Serial']}
      initialRows={[
        { id: '1', code: 'AST-801', title: 'BlueStar Industrial Chiller 40T', owner: 'Meridian Unit 2', meta: 'SN-BS40-9912 · Under AMC', status: 'UNDER_SERVICE' },
        { id: '2', code: 'AST-802', title: 'Siemens S7-1500 PLC Rack', owner: 'Tata Taloja', meta: 'SN-SIE-4410 · Active', status: 'OPERATIONAL' },
      ]}
    />
  );
}
