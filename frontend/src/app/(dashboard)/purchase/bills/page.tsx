import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function VendorBillsPage() {
  return (
    <HorizonModuleView
      title="Vendor bills"
      description="Three-way matched supplier invoices, GST input tax credit, and payable scheduling."
      moduleLabel="Purchasing"
      moduleHref="/purchase/orders"
      apiEndpoint="/purchase/bills"
      readOnly
      statuses={['UNPAID', 'APPROVED', 'PAID']}
      columnsLabels={['Bill #', 'Supplier Invoice', 'Vendor', 'Amount / Due']}
      initialRows={[
        { id: '1', code: 'BILL-2026-031', title: 'INV-REL-8821 · Copper Coils', owner: 'Reliance Industrial', meta: '₹87,500 · Due Jan 05', status: 'UNPAID' },
        { id: '2', code: 'BILL-2026-032', title: 'INV-DEL-4410 · Workstations', owner: 'Dell India', meta: '₹3,40,000 · Settled', status: 'PAID' },
      ]}
    />
  );
}
