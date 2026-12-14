import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function UsersSettingsPage() {
  return (
    <HorizonModuleView
      title="Users"
      description="Workspace user accounts, assigned roles, and last login activity."
      moduleLabel="Settings"
      moduleHref="/settings"
      apiEndpoint="/rbac/users"
      readOnly
      statuses={['ACTIVE', 'INVITED', 'SUSPENDED']}
      columnsLabels={['User #', 'Name & Email', 'Role', 'Last Active']}
      initialRows={[
        { id: '1', code: 'USR-001', title: 'Pratul Makar (admin@solerp.io)', owner: 'SUPER_ADMIN', meta: 'Active now', status: 'ACTIVE' },
        { id: '2', code: 'USR-002', title: 'Pooja Sharma (pooja.sharma@solerp.io)', owner: 'HR_MANAGER', meta: '2 hours ago', status: 'ACTIVE' },
      ]}
    />
  );
}
