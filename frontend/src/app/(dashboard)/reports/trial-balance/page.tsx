import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TrialBalancePage() {
  return (
    <HorizonModuleView
      title="Trial balance"
      description="Balanced debit and credit summary across all active general ledger accounts."
      moduleLabel="Reports"
      moduleHref="/analytics/overview"
      readOnly
      statuses={['BALANCED']}
      columnsLabels={['Code', 'Account Name', 'Debit (₹)', 'Credit (₹)']}
      initialRows={[
        { id: '1', code: '1020', title: 'Bank Accounts', owner: '₹34,20,000', meta: '₹0', status: 'BALANCED' },
        { id: '2', code: '1030', title: 'Accounts Receivable', owner: '₹8,45,000', meta: '₹0', status: 'BALANCED' },
        { id: '3', code: '4010', title: 'Sales Revenue', owner: '₹0', meta: '₹28,40,000', status: 'BALANCED' },
        { id: '4', code: '3010', title: 'Retained Earnings', owner: '₹0', meta: '₹14,25,000', status: 'BALANCED' },
      ]}
    />
  );
}
