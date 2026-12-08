import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TrainingPage() {
  return (
    <HorizonModuleView
      title="Training"
      description="Employee skill programs, safety inductions, and compliance workshops."
      moduleLabel="HRMS"
      moduleHref="/hrms/employees"
      createLabel="New program"
      statuses={['IN_PROGRESS', 'COMPLETED', 'SCHEDULED']}
      columnsLabels={['Course #', 'Training Program', 'Trainer', 'Completion']}
      initialRows={[
        { id: '1', code: 'TRN-101', title: 'POSH & Workplace Compliance 2026', owner: 'Pooja Sharma', meta: '44 / 48 completed', status: 'IN_PROGRESS' },
        { id: '2', code: 'TRN-102', title: 'HVAC Field Safety & Lockout', owner: 'Arjun Das', meta: '14 / 14 completed', status: 'COMPLETED' },
      ]}
    />
  );
}
