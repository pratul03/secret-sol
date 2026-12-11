import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MyPayslipsPage() {
  return (
    <HorizonModuleView
      title="My payslips"
      description="View and download monthly salary statements and tax deductions."
      moduleLabel="Portals"
      moduleHref="/portal"
      readOnly
      statuses={['PAID']}
      columnsLabels={['Payslip #', 'Pay Period', 'Gross / Deductions', 'Net Credited']}
      initialRows={[
        { id: '1', code: 'PSL-2026-11', title: 'November 2026', owner: 'Gross ₹1,45,000 · Ded ₹21,200', meta: '₹1,23,800', status: 'PAID' },
        { id: '2', code: 'PSL-2026-10', title: 'October 2026', owner: 'Gross ₹1,45,000 · Ded ₹21,200', meta: '₹1,23,800', status: 'PAID' },
      ]}
    />
  );
}
