import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SlaMonitorPage() {
  return (
    <HorizonModuleView
      title="SLA monitor"
      description="Track response-time SLAs, resolution deadlines, and breach alerts."
      moduleLabel="Field service"
      moduleHref="/field-service/dispatch"
      readOnly
      statuses={['ON_TRACK', 'AT_RISK', 'BREACHED']}
      columnsLabels={['SLA #', 'Ticket / Work Order', 'Customer', 'Time Remaining']}
      initialRows={[
        { id: '1', code: 'SLA-901', title: 'TKT-401 · Chiller Pressure Drop', owner: 'Meridian Textiles', meta: '1h 45m left (4h SLA)', status: 'AT_RISK' },
        { id: '2', code: 'SLA-902', title: 'TKT-402 · Calibration Cert', owner: 'Infosys BPO', meta: '18h left (24h SLA)', status: 'ON_TRACK' },
      ]}
    />
  );
}
