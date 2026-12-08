import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function DepartmentsPage() {
  return (
    <HorizonModuleView
      title="Departments"
      description="Organizational units, department heads, cost centers, and headcount."
      moduleLabel="HRMS"
      moduleHref="/hrms/employees"
      apiEndpoint="/hrms/departments"
      readOnly
      statuses={['ACTIVE']}
      columnsLabels={['Code', 'Department Name', 'Department Head', 'Headcount']}
      initialRows={[
        { id: '1', code: 'DEPT-ENG', title: 'Engineering & Product', owner: 'Aditya Roy', meta: '18 employees', status: 'ACTIVE' },
        { id: '2', code: 'DEPT-OPS', title: 'Field Operations & Logistics', owner: 'Vikram Mehta', meta: '16 employees', status: 'ACTIVE' },
        { id: '3', code: 'DEPT-FIN', title: 'Finance & HR', owner: 'Pooja Sharma', meta: '14 employees', status: 'ACTIVE' },
      ]}
    />
  );
}
