import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function WebhooksPage() {
  return (
    <HorizonModuleView
      title="Webhooks"
      description="Real-time event subscriptions for invoices, orders, stock alerts, and payroll."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="Add webhook"
      statuses={['ACTIVE', 'PAUSED']}
      columnsLabels={['Hook #', 'Target URL', 'Subscribed Events', 'Delivery']}
      initialRows={[
        { id: '1', code: 'WHK-01', title: 'https://hooks.acme.in/erp-events', owner: 'invoice.paid, order.created', meta: '99.8% success', status: 'ACTIVE' },
      ]}
    />
  );
}
