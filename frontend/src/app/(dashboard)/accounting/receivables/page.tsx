import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ReceivablesPage() {
  return (
    <HorizonModuleView
      title="Receivables"
      description="Customer aging buckets, overdue invoices, and automated payment reminders."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      readOnly
      statuses={['CURRENT', 'OVERDUE_30', 'OVERDUE_60']}
      columnsLabels={['Invoice #', 'Customer', 'Due Date', 'Outstanding']}
      initialRows={[
        { id: '1', code: 'INV-2026-0045', title: 'Tata Consultancy Services', owner: 'Due Jan 10, 2027', meta: '₹2,45,000', status: 'CURRENT' },
        { id: '2', code: 'INV-2026-0031', title: 'Meridian Textiles', owner: 'Due Nov 20, 2026', meta: '₹68,000 (37 days)', status: 'OVERDUE_30' },
      ]}
    />
  );
}
