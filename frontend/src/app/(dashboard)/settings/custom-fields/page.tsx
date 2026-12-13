import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CustomFieldsPage() {
  return (
    <HorizonModuleView
      title="Custom fields"
      description="Add tenant-specific JSONB fields to Employees, Leads, Orders, and Invoices."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="Add field"
      statuses={['ACTIVE', 'HIDDEN']}
      columnsLabels={['Key', 'Field Label', 'Entity', 'Type']}
      initialRows={[
        { id: '1', code: 'cf_gst_state', title: 'Place of Supply State Code', owner: 'Sales Invoice', meta: 'Text (2 chars)', status: 'ACTIVE' },
        { id: '2', code: 'cf_blood_grp', title: 'Emergency Blood Group', owner: 'Employee', meta: 'Select', status: 'ACTIVE' },
      ]}
    />
  );
}
