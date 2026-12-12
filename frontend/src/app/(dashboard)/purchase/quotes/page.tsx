import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SupplierQuotesPage() {
  return (
    <HorizonModuleView
      title="Supplier quotes"
      description="Compare vendor RFQs, unit rates, lead times, and payment terms side by side."
      moduleLabel="Purchasing"
      moduleHref="/purchase/orders"
      createLabel="New RFQ"
      statuses={['RECEIVED', 'SELECTED', 'DECLINED']}
      columnsLabels={['RFQ #', 'Item / Scope', 'Supplier', 'Quoted Total']}
      initialRows={[
        { id: '1', code: 'RFQ-101', title: 'Siemens PLC Modules (10x)', owner: 'Reliance Industrial', meta: '₹2,10,000 · 5 days lead', status: 'SELECTED' },
        { id: '2', code: 'RFQ-102', title: 'Siemens PLC Modules (10x)', owner: 'Apex Controls', meta: '₹2,24,000 · 7 days lead', status: 'DECLINED' },
      ]}
    />
  );
}
