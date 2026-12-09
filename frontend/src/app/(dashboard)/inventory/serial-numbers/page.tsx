import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SerialNumbersPage() {
  return (
    <HorizonModuleView
      title="Serial numbers"
      description="Unit-level serial tracking for warranty, field assets, and traceability."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      createLabel="Add serial"
      statuses={['IN_STOCK', 'ALLOCATED', 'SHIPPED']}
      columnsLabels={['Serial #', 'Product', 'Warehouse / Customer', 'Warranty']}
      initialRows={[
        { id: '1', code: 'SN-BS40-9912', title: 'BlueStar Chiller 40T', owner: 'Meridian Textiles', meta: 'Valid till Dec 2027', status: 'SHIPPED' },
        { id: '2', code: 'SN-SIE-4419', title: 'Siemens S7-1500 PLC', owner: 'Mumbai Central WH', meta: 'In warranty', status: 'IN_STOCK' },
      ]}
    />
  );
}
