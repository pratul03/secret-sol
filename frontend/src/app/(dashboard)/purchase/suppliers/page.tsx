import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SuppliersPage() {
  return (
    <HorizonModuleView
      title="Suppliers"
      description="Shared vendor master with GSTIN, PAN, payment terms, and performance ratings."
      moduleLabel="Purchasing"
      moduleHref="/purchase/orders"
      apiEndpoint="/parties?type=VENDOR"
      readOnly
      statuses={['PREFERRED', 'ACTIVE', 'ON_HOLD']}
      columnsLabels={['Vendor #', 'Supplier Name', 'Category', 'GSTIN / Terms']}
      initialRows={[
        { id: '1', code: 'VND-101', title: 'Reliance Industrial Supplies', owner: 'Raw Materials', meta: '27AAACR5055K1Z1 · Net 30', status: 'PREFERRED' },
        { id: '2', code: 'VND-102', title: 'Dell India Pvt Ltd', owner: 'IT Hardware', meta: '29AAACD1234F1Z5 · Net 15', status: 'ACTIVE' },
      ]}
    />
  );
}
