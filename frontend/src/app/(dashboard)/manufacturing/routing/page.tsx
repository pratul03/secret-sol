import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function RoutingPage() {
  return (
    <HorizonModuleView
      title="Routing"
      description="Sequential manufacturing operations, cycle times, and work-center paths."
      moduleLabel="Manufacturing"
      moduleHref="/manufacturing/orders"
      createLabel="New routing"
      statuses={['ACTIVE', 'DRAFT']}
      columnsLabels={['Route #', 'Product Routing', 'Operations', 'Total Cycle Time']}
      initialRows={[
        { id: '1', code: 'RT-CH40', title: 'Chiller 40T Standard Assembly', owner: '5 operations', meta: '14.5 hrs', status: 'ACTIVE' },
        { id: '2', code: 'RT-PLC1', title: 'Control Panel Wiring & Test', owner: '3 operations', meta: '4.0 hrs', status: 'ACTIVE' },
      ]}
    />
  );
}
