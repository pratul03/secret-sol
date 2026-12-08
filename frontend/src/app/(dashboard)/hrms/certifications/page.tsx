import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CertificationsPage() {
  return (
    <HorizonModuleView
      title="Certifications"
      description="Track employee technical licenses, safety certificates, and renewal dates."
      moduleLabel="HRMS"
      moduleHref="/hrms/employees"
      createLabel="Add certificate"
      statuses={['VALID', 'EXPIRING_SOON', 'EXPIRED']}
      columnsLabels={['Cert #', 'Certification', 'Employee', 'Valid Until']}
      initialRows={[
        { id: '1', code: 'CRT-201', title: 'Industrial Refrigeration Level II', owner: 'Arjun Das', meta: 'Expires Nov 2027', status: 'VALID' },
        { id: '2', code: 'CRT-202', title: 'Siemens PLC Safety Spec', owner: 'Vikram Nair', meta: 'Expires Jan 2027', status: 'EXPIRING_SOON' },
      ]}
    />
  );
}
