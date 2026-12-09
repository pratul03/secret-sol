import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CycleCountsPage() {
  return (
    <HorizonModuleView
      title="Cycle counts"
      description="Scheduled physical inventory audits and stock variance reconciliations."
      moduleLabel="Inventory"
      moduleHref="/inventory/products"
      createLabel="Start count"
      statuses={['IN_PROGRESS', 'RECONCILED', 'SCHEDULED']}
      columnsLabels={['Count #', 'Warehouse / Zone', 'Auditor', 'Variance']}
      initialRows={[
        { id: '1', code: 'CNT-2026-11', title: 'Mumbai WH · Aisle A–D', owner: 'Vikram Mehta', meta: '0 variance · 140 SKUs', status: 'RECONCILED' },
        { id: '2', code: 'CNT-2026-12', title: 'Bengaluru Hub · Cold Store', owner: 'Sneha Patel', meta: 'In progress · 38 SKUs', status: 'IN_PROGRESS' },
      ]}
    />
  );
}
