import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function NotificationsPage() {
  return (
    <HorizonModuleView
      title="Notifications"
      description="System alerts, workflow updates, and @mentions across your workspace."
      moduleLabel="Inbox"
      moduleHref="/inbox/notifications"
      readOnly
      statuses={['UNREAD', 'READ']}
      columnsLabels={['ID', 'Alert', 'Module', 'Timestamp']}
      initialRows={[
        { id: '1', code: 'NTF-001', title: 'Invoice INV-2026-0042 paid by Infosys Limited', owner: 'Sales', meta: '12 mins ago', status: 'UNREAD' },
        { id: '2', code: 'NTF-002', title: 'Low stock alert: Copper Coil 2mm below reorder level', owner: 'Inventory', meta: '1 hour ago', status: 'UNREAD' },
        { id: '3', code: 'NTF-003', title: 'Payroll Run for November finalized', owner: 'HRMS', meta: 'Yesterday', status: 'READ' },
      ]}
    />
  );
}
