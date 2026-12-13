import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ApiKeysPage() {
  return (
    <HorizonModuleView
      title="API keys"
      description="Manage scoped REST API keys for external ERP integrations and scripts."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="Generate key"
      statuses={['ACTIVE', 'REVOKED']}
      columnsLabels={['Prefix', 'Key Name', 'Scopes', 'Last Used']}
      initialRows={[
        { id: '1', code: 'sol_live_9f2a', title: 'Warehouse Scanner Sync', owner: 'inventory:read,write', meta: '5 mins ago', status: 'ACTIVE' },
        { id: '2', code: 'sol_live_3c81', title: 'BI Reporting Export', owner: 'analytics:read', meta: 'Yesterday', status: 'ACTIVE' },
      ]}
    />
  );
}
