import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SalesForecastPage() {
  return (
    <HorizonModuleView
      title="Sales forecast"
      description="Weighted CRM pipeline forecast by closing month and deal probability."
      moduleLabel="Reports"
      moduleHref="/analytics/overview"
      readOnly
      statuses={['COMMITTED', 'BEST_CASE', 'PIPELINE']}
      columnsLabels={['Period', 'Forecast Bucket', 'Deals Count', 'Weighted Value']}
      initialRows={[
        { id: '1', code: 'FC-JAN27', title: 'January 2027 · Committed', owner: '12 deals (80%+)', meta: '₹14,20,000', status: 'COMMITTED' },
        { id: '2', code: 'FC-FEB27', title: 'February 2027 · Best Case', owner: '18 deals (50%+)', meta: '₹19,80,000', status: 'BEST_CASE' },
      ]}
    />
  );
}
