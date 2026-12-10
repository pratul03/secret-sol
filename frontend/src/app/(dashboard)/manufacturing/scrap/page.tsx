import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ScrapPage() {
  return (
    <HorizonModuleView
      title="Scrap"
      description="Record production scrap, material wastage, and recovery valuation."
      moduleLabel="Manufacturing"
      moduleHref="/manufacturing/orders"
      createLabel="Log scrap"
      statuses={['RECORDED', 'RECYCLED']}
      columnsLabels={['Scrap #', 'Material / Order', 'Work Center', 'Qty / Loss Value']}
      initialRows={[
        { id: '1', code: 'SCR-101', title: 'Copper Offcuts · PRD-2026-014', owner: 'WC-CNC-02', meta: '4.2 kg · ₹3,100', status: 'RECYCLED' },
      ]}
    />
  );
}
