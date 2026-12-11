import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function MyExpensesPage() {
  return (
    <HorizonModuleView
      title="My expenses"
      description="Submit travel, meal, and client reimbursement claims."
      moduleLabel="Portals"
      moduleHref="/portal"
      createLabel="New claim"
      statuses={['PENDING', 'APPROVED', 'REIMBURSED']}
      columnsLabels={['Claim #', 'Expense Description', 'Category', 'Amount']}
      initialRows={[
        { id: '1', code: 'EXP-401', title: 'Client Visit Cab & Toll', owner: 'Travel', meta: '₹1,850', status: 'APPROVED' },
        { id: '2', code: 'EXP-402', title: 'Internet Allowance · Dec', owner: 'Remote Work', meta: '₹1,500', status: 'REIMBURSED' },
      ]}
    />
  );
}
