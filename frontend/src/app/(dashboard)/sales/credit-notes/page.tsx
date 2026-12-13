import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CreditNotesPage() {
  return (
    <HorizonModuleView
      title="Credit notes"
      description="Issue GST-compliant sales returns and invoice credit adjustments."
      moduleLabel="Sales"
      moduleHref="/sales/orders"
      apiEndpoint="/sales/credit-notes"
      readOnly
      statuses={['ISSUED', 'APPLIED', 'DRAFT']}
      columnsLabels={['Credit Note #', 'Customer / Invoice', 'Reason', 'Credit Amount']}
      initialRows={[
        { id: '1', code: 'CN-2026-007', title: 'Infosys Ltd · INV-2026-0042', owner: 'Damaged in transit', meta: '₹18,500', status: 'APPLIED' },
        { id: '2', code: 'CN-2026-008', title: 'Dell India · INV-2026-0039', owner: 'Rate difference', meta: '₹9,200', status: 'ISSUED' },
      ]}
    />
  );
}
