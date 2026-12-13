import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function AuditLogPage() {
  return (
    <HorizonModuleView
      title="Audit log"
      description="Immutable trail of who changed what and when across every business module."
      moduleLabel="Settings"
      moduleHref="/settings"
      apiEndpoint="/audit"
      readOnly
      statuses={['CREATE', 'UPDATE', 'LOGIN']}
      columnsLabels={['Event #', 'Action & Entity', 'Actor', 'Timestamp']}
      initialRows={[
        { id: '1', code: 'AUD-9901', title: 'UPDATE · Company Preferences (Horizon Theme)', owner: 'admin@solerp.io', meta: 'Just now', status: 'UPDATE' },
        { id: '2', code: 'AUD-9900', title: 'CREATE · Invoice INV-2026-0042', owner: 'admin@solerp.io', meta: '2 hours ago', status: 'CREATE' },
        { id: '3', code: 'AUD-9899', title: 'LOGIN · Session Authenticated', owner: 'admin@solerp.io', meta: 'Today 9:15 AM', status: 'LOGIN' },
      ]}
    />
  );
}
