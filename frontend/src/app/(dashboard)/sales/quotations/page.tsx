import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function QuotationsPage() {
  return (
    <HorizonModuleView
      title="Quotations"
      description="Versioned sales quotes with GST calculations, discounts, approvals, and PDF export."
      moduleLabel="Sales"
      moduleHref="/sales/orders"
      apiEndpoint="/sales/quotations"
      readOnly
      statuses={['DRAFT', 'SENT', 'ACCEPTED', 'EXPIRED']}
      columnsLabels={['Quote #', 'Customer / Deal', 'Sales Rep', 'Total Value']}
      initialRows={[
        { id: '1', code: 'QTN-2026-041', title: 'Tata Enterprise · 50-Seat Suite', owner: 'Aditya Roy', meta: '₹6,40,000 (incl. GST)', status: 'SENT' },
        { id: '2', code: 'QTN-2026-042', title: 'Reliance Retail · POS Integration', owner: 'Sneha Patel', meta: '₹3,15,000 (incl. GST)', status: 'ACCEPTED' },
        { id: '3', code: 'QTN-2026-043', title: 'Wipro Tech · Custom Field Add-on', owner: 'Rahul Verma', meta: '₹1,85,000', status: 'DRAFT' },
      ]}
    />
  );
}
