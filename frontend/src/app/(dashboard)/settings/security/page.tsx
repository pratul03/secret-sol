import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function SecuritySettingsPage() {
  return (
    <HorizonModuleView
      title="Security"
      description="Password policies, session lifetimes, MFA enforcement, and SSO configuration."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="Add policy"
      statuses={['ENFORCED', 'OPTIONAL']}
      columnsLabels={['Policy #', 'Security Control', 'Scope', 'Configuration']}
      initialRows={[
        { id: '1', code: 'SEC-01', title: 'httpOnly Cookie JWT Rotation', owner: 'All Users', meta: '15m access / 7d refresh', status: 'ENFORCED' },
        { id: '2', code: 'SEC-02', title: 'Rate Limiting (ThrottlerGuard)', owner: 'All API Routes', meta: '120 requests / min', status: 'ENFORCED' },
        { id: '3', code: 'SEC-03', title: 'Two-Factor Authentication (TOTP)', owner: 'Admins', meta: 'Opt-in', status: 'OPTIONAL' },
      ]}
    />
  );
}
