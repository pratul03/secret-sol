import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CustomerInvoicesPage() {
  return (
    <HorizonModuleView
      title="My invoices"
      description="Download GST tax invoices and check payment status."
      moduleLabel="Customer portal"
      moduleHref="/customer-portal"
      readOnly
      statuses={['PAID', 'PENDING']}
      columnsLabels={['Invoice #', 'Description', 'Due Date', 'Total Amount']}
      initialRows={[
        { id: '1', code: 'INV-2026-0042', title: 'Annual AMC & Preventive Service', owner: 'Paid via NEFT', meta: '₹1,18,000', status: 'PAID' },
        { id: '2', code: 'INV-2026-0049', title: 'Compressor Seal Replacement Parts', owner: 'Due Jan 10, 2027', meta: '₹24,500', status: 'PENDING' },
      ]}
    />
  );
}
