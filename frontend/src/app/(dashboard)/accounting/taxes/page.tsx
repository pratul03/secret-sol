import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TaxesPage() {
  return (
    <HorizonModuleView
      title="Taxes"
      description="GST (CGST, SGST, IGST) output/input registers, TDS deductions, and GSTR-1/3B summaries."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      createLabel="New tax rule"
      statuses={['FILING_DUE', 'FILED', 'ACTIVE']}
      columnsLabels={['Tax Code', 'Compliance Return', 'Period', 'Net Liability']}
      initialRows={[
        { id: '1', code: 'GSTR-3B', title: 'Monthly GST Summary Return', owner: 'Dec 2026', meta: 'Output ₹3.2L · ITC ₹1.3L', status: 'FILING_DUE' },
        { id: '2', code: 'TDS-26Q', title: 'Quarterly TDS on Contractors/Rent', owner: 'Q3 FY26–27', meta: '₹64,500', status: 'FILED' },
      ]}
    />
  );
}
