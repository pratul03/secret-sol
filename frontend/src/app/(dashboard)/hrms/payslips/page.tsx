import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function PayslipsPage() {
  return (
    <HorizonModuleView
      title="Payslips"
      description="Monthly employee payslips with statutory PF, ESI, PT, and TDS breakdowns."
      moduleLabel="HRMS"
      moduleHref="/hrms/employees"
      readOnly
      statuses={['PAID', 'APPROVED']}
      columnsLabels={['Payslip #', 'Employee', 'Pay Period', 'Net Pay']}
      initialRows={[
        { id: '1', code: 'PSL-2611-01', title: 'Aditya Roy · Senior Engineer', owner: 'November 2026', meta: '₹1,12,400', status: 'PAID' },
        { id: '2', code: 'PSL-2611-02', title: 'Pooja Sharma · HR Lead', owner: 'November 2026', meta: '₹94,200', status: 'PAID' },
      ]}
    />
  );
}
