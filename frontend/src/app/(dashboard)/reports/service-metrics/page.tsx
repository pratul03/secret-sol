import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ServiceMetricsPage() {
  return (
    <HorizonModuleView
      title="Service metrics"
      description="Field service first-time fix rate, mean time to resolve, and SLA compliance."
      moduleLabel="Reports"
      moduleHref="/analytics/overview"
      readOnly
      statuses={['ON_TARGET', 'IMPROVING']}
      columnsLabels={['Metric #', 'KPI Name', 'Period', 'Value']}
      initialRows={[
        { id: '1', code: 'KPI-FS1', title: 'SLA Compliance Rate', owner: 'Dec 2026', meta: '96.4% (Target 95%)', status: 'ON_TARGET' },
        { id: '2', code: 'KPI-FS2', title: 'First-Time Fix Rate', owner: 'Dec 2026', meta: '89.2% (+3.1%)', status: 'IMPROVING' },
        { id: '3', code: 'KPI-FS3', title: 'Mean Response Time', owner: 'Dec 2026', meta: '28 mins', status: 'ON_TARGET' },
      ]}
    />
  );
}
