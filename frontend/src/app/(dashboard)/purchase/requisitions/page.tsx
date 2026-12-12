import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function RequisitionsPage() {
  return (
    <HorizonModuleView
      title="Requisitions"
      description="Internal purchase requests from departments and production lines awaiting approval."
      moduleLabel="Purchasing"
      moduleHref="/purchase/orders"
      createLabel="New requisition"
      statuses={['PENDING', 'APPROVED', 'CONVERTED']}
      columnsLabels={['Req #', 'Requested Items', 'Department', 'Est. Value']}
      initialRows={[
        { id: '1', code: 'PRQ-2026-019', title: 'Copper Coil 2mm & Brass Valves', owner: 'Manufacturing', meta: '₹64,000 · Urgent', status: 'PENDING' },
        { id: '2', code: 'PRQ-2026-020', title: 'Field Engineer Safety Kits (12)', owner: 'Field Service', meta: '₹36,000', status: 'APPROVED' },
      ]}
    />
  );
}
