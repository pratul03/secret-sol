import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ShiftsPage() {
  return (
    <HorizonModuleView
      title="Shifts"
      description="Configure work shift timings, grace periods, weekly offs, and holiday calendars."
      moduleLabel="HRMS"
      moduleHref="/hrms/employees"
      apiEndpoint="/hrms/shifts"
      readOnly
      statuses={['ACTIVE', 'INACTIVE']}
      columnsLabels={['Code', 'Shift Name', 'Timing', 'Grace / Assigned']}
      initialRows={[
        { id: '1', code: 'SHF-GEN', title: 'General Day Shift', owner: '09:30 AM – 06:30 PM', meta: '15 min grace · 34 staff', status: 'ACTIVE' },
        { id: '2', code: 'SHF-FLD', title: 'Field Service Roster', owner: '08:00 AM – 05:00 PM', meta: '30 min grace · 14 staff', status: 'ACTIVE' },
      ]}
    />
  );
}
