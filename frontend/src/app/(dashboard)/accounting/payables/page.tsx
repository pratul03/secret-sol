import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function PayablesPage() {
  return (
    <HorizonModuleView
      title="Payables"
      description="Supplier bill aging, upcoming vendor payouts, and TDS payable tracking."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      readOnly
      statuses={['DUE_SOON', 'SCHEDULED', 'OVERDUE']}
      columnsLabels={['Bill #', 'Vendor', 'Due Date', 'Balance Payable']}
      initialRows={[
        { id: '1', code: 'BILL-2026-031', title: 'Reliance Industrial Supplies', owner: 'Due Jan 05, 2027', meta: '₹87,500', status: 'DUE_SOON' },
        { id: '2', code: 'BILL-2026-028', title: 'AWS India Cloud', owner: 'Due Dec 31, 2026', meta: '₹42,100', status: 'SCHEDULED' },
      ]}
    />
  );
}
