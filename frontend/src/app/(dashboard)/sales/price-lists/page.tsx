import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function PriceListsPage() {
  return (
    <HorizonModuleView
      title="Price lists"
      description="Manage customer-tier pricing, seasonal discounts, and regional rate cards."
      moduleLabel="Sales"
      moduleHref="/sales/orders"
      createLabel="New price list"
      statuses={['ACTIVE', 'DRAFT', 'ARCHIVED']}
      columnsLabels={['Code', 'Price List Name', 'Currency', 'Validity']}
      initialRows={[
        { id: '1', code: 'PL-STD-26', title: 'Standard Enterprise INR', owner: 'INR', meta: 'FY 2026–27 · 48 SKUs', status: 'ACTIVE' },
        { id: '2', code: 'PL-DIST-26', title: 'Distributor Wholesale (-12%)', owner: 'INR', meta: 'FY 2026–27 · 32 SKUs', status: 'ACTIVE' },
        { id: '3', code: 'PL-EXP-USD', title: 'Export USD Rate Card', owner: 'USD', meta: 'Q1 2027 · 19 SKUs', status: 'DRAFT' },
      ]}
    />
  );
}
