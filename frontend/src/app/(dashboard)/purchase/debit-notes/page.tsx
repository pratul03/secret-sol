import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function DebitNotesPage() {
  return (
    <HorizonModuleView
      title="Debit notes"
      description="Issue purchase return debit notes and vendor billing adjustments."
      moduleLabel="Purchasing"
      moduleHref="/purchase/orders"
      apiEndpoint="/purchase/debit-notes"
      readOnly
      statuses={['ISSUED', 'SETTLED', 'DRAFT']}
      columnsLabels={['Debit Note #', 'Supplier Bill', 'Vendor', 'Adjustment']}
      initialRows={[
        { id: '1', code: 'DN-2026-004', title: 'BILL-2026-031 · Short Qty', owner: 'Reliance Industrial', meta: '₹12,400', status: 'ISSUED' },
      ]}
    />
  );
}
