import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function IntegrationsPage() {
  return (
    <HorizonModuleView
      title="Integrations"
      description="Connected email (SES/SMTP), object storage (S3), WhatsApp, and e-invoicing connectors."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="Add connector"
      statuses={['CONNECTED', 'DISCONNECTED']}
      columnsLabels={['ID', 'Integration', 'Category', 'Endpoint / Status']}
      initialRows={[
        { id: '1', code: 'INT-S3', title: 'AWS S3 / Presigned Storage', owner: 'Storage', meta: 'ap-south-1', status: 'CONNECTED' },
        { id: '2', code: 'INT-SES', title: 'SMTP / AWS SES Mailer', owner: 'Email', meta: 'noreply@solerp.io', status: 'CONNECTED' },
        { id: '3', code: 'INT-WA', title: 'WhatsApp Business API', owner: 'Messaging', meta: 'Feature 910', status: 'DISCONNECTED' },
      ]}
    />
  );
}
