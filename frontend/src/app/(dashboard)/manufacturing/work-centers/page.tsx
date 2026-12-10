import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function WorkCentersPage() {
  return (
    <HorizonModuleView
      title="Work centers"
      description="Shop-floor assembly lines, CNC bays, capacity hours, and hourly rates."
      moduleLabel="Manufacturing"
      moduleHref="/manufacturing/orders"
      createLabel="Add work center"
      statuses={['OPERATIONAL', 'MAINTENANCE']}
      columnsLabels={['WC #', 'Work Center', 'Supervisor', 'Capacity / Rate']}
      initialRows={[
        { id: '1', code: 'WC-ASM-01', title: 'Chiller Final Assembly Bay 1', owner: 'Vikram Mehta', meta: '8 hrs/day · ₹1,200/hr', status: 'OPERATIONAL' },
        { id: '2', code: 'WC-CNC-02', title: 'CNC Sheet Metal Bay', owner: 'Rohan Kulkarni', meta: '16 hrs/day · ₹1,800/hr', status: 'OPERATIONAL' },
      ]}
    />
  );
}
