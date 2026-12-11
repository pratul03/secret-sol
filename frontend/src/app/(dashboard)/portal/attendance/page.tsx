import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MyAttendancePage() {
  return (
    <HorizonModuleView
      title="My attendance"
      description="Personal punch-in/out history, working hours, and shift details."
      moduleLabel="Portals"
      moduleHref="/portal"
      readOnly
      statuses={['PRESENT', 'LATE', 'LEAVE']}
      columnsLabels={['Date', 'Shift', 'Check In / Out', 'Worked Hours']}
      initialRows={[
        { id: '1', code: '2026-12-27', title: 'General Day Shift', owner: '09:28 AM – Active', meta: 'In progress', status: 'PRESENT' },
        { id: '2', code: '2026-12-26', title: 'General Day Shift', owner: '09:31 AM – 06:35 PM', meta: '9h 04m', status: 'PRESENT' },
      ]}
    />
  );
}
