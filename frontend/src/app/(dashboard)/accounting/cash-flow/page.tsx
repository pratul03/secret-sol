import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CashFlowPage() {
  return (
    <HorizonModuleView
      title="Cash flow"
      description="Operating, investing, and financing cash inflows vs. outflows."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      readOnly
      statuses={['INFLOW', 'OUTFLOW']}
      columnsLabels={['Period', 'Category', 'Account', 'Net Movement']}
      initialRows={[
        { id: '1', code: 'CF-DEC-IN', title: 'Customer Collections & Receipts', owner: 'Operating', meta: '+₹28,40,000', status: 'INFLOW' },
        { id: '2', code: 'CF-DEC-OUT', title: 'Payroll, Vendors & GST Remittance', owner: 'Operating', meta: '-₹16,20,000', status: 'OUTFLOW' },
      ]}
    />
  );
}
