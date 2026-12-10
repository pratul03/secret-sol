import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function BomPage() {
  return (
    <HorizonModuleView
      title="Bill of materials"
      description="Multi-level product recipes, component quantities, and versioned BOMs."
      moduleLabel="Manufacturing"
      moduleHref="/manufacturing/orders"
      createLabel="New BOM"
      statuses={['ACTIVE', 'DRAFT', 'ARCHIVED']}
      columnsLabels={['BOM #', 'Finished Good', 'Version', 'Components / Cost']}
      initialRows={[
        { id: '1', code: 'BOM-40T-V2', title: 'Industrial Chiller Unit 40T', owner: 'v2.1', meta: '24 components · ₹1,84,000', status: 'ACTIVE' },
        { id: '2', code: 'BOM-PLC-V1', title: 'Smart Control Panel S7', owner: 'v1.0', meta: '14 components · ₹42,500', status: 'ACTIVE' },
      ]}
    />
  );
}
