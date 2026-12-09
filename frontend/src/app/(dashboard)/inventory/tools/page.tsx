import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ToolsPage() {
  return (
    <HorizonModuleView
      title="Tools"
      description="Track calibrated field tools, diagnostic kits, and engineer custody."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      createLabel="Issue tool"
      statuses={['ISSUED', 'AVAILABLE', 'CALIBRATION']}
      columnsLabels={['Tool #', 'Equipment', 'Custodian', 'Calibration Due']}
      initialRows={[
        { id: '1', code: 'TL-101', title: 'Fluke Thermal Camera Ti401', owner: 'Arjun Das', meta: 'Due Mar 2027', status: 'ISSUED' },
        { id: '2', code: 'TL-102', title: 'Digital Manifold Gauge Set', owner: 'Mumbai Tool Crib', meta: 'Calibrated Dec 2026', status: 'AVAILABLE' },
      ]}
    />
  );
}
