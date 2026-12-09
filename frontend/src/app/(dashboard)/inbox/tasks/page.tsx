import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MyTasksPage() {
  return (
    <HorizonModuleView
      title="My tasks"
      description="Personal action items across CRM deals, field visits, and project milestones."
      moduleLabel="Inbox"
      moduleHref="/inbox/tasks"
      createLabel="New task"
      statuses={['OPEN', 'IN_PROGRESS', 'DONE']}
      columnsLabels={['Task #', 'Action Item', 'Assigned By', 'Due Date']}
      initialRows={[
        { id: '1', code: 'TSK-201', title: 'Follow up with Tata Enterprise on Q1 renewal', owner: 'Pratul Makar', meta: 'Today, 4:00 PM', status: 'OPEN' },
        { id: '2', code: 'TSK-202', title: 'Verify GRN-2026-0019 against PO-2026-0012', owner: 'Vikram Mehta', meta: 'Tomorrow', status: 'IN_PROGRESS' },
        { id: '3', code: 'TSK-203', title: 'Approve December shift roster', owner: 'HR Ops', meta: 'Completed', status: 'DONE' },
      ]}
    />
  );
}
