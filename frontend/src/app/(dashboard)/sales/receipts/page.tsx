import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ReceiptsPage() {
  return (
    <HorizonModuleView
      title="Receipts"
      description="Record customer payments, partial settlements, NEFT/UPI references, and TDS deductions."
      moduleLabel="Sales"
      moduleHref="/sales/orders"
      apiEndpoint="/sales/payments"
      readOnly
      statuses={['CLEARED', 'PENDING', 'PARTIAL']}
      columnsLabels={['Receipt #', 'Customer', 'Payment Mode', 'Amount Received']}
      initialRows={[
        { id: '1', code: 'RCP-2026-091', title: 'Infosys Limited', owner: 'NEFT · HDFC-8821', meta: '₹1,18,000', status: 'CLEARED' },
        { id: '2', code: 'RCP-2026-092', title: 'Tata Consultancy Services', owner: 'RTGS · ICICI-4012', meta: '₹1,50,000', status: 'PARTIAL' },
      ]}
    />
  );
}
