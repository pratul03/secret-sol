import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TaskBoardPage() {
  return (
    <HorizonModuleView
      title="Task board"
      description="Project task assignments, priorities, sprint status, and deliverables."
      moduleLabel="Projects"
      moduleHref="/projects"
      createLabel="New task"
      statuses={['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']}
      columnsLabels={['Task #', 'Task Title', 'Assignee', 'Project / Due']}
      initialRows={[
        { id: '1', code: 'PRJ-T1', title: 'Configure GST E-Invoice Sandbox', owner: 'Aditya Roy', meta: 'solERP Rollout · Dec 29', status: 'IN_PROGRESS' },
        { id: '2', code: 'PRJ-T2', title: 'Warehouse Bin Barcode Labels', owner: 'Vikram Mehta', meta: 'Mumbai Hub · Dec 30', status: 'TODO' },
      ]}
    />
  );
}
