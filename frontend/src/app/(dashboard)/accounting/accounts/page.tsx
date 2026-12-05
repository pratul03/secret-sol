import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ChartOfAccountsPage() {
  return (
    <HorizonModuleView
      title="Chart of accounts"
      description="Structured asset, liability, equity, revenue, and expense ledger hierarchy."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      apiEndpoint="/accounting/accounts"
      readOnly
      statuses={['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE']}
      columnsLabels={['Code', 'Account Name', 'Group', 'Current Balance']}
      initialRows={[
        { id: '1', code: '1020', title: 'Bank Accounts (HDFC / ICICI)', owner: 'Current Assets', meta: '₹34,20,000', status: 'ASSET' },
        { id: '2', code: '1030', title: 'Accounts Receivable (Debtors)', owner: 'Current Assets', meta: '₹8,45,000', status: 'ASSET' },
        { id: '3', code: '2020', title: 'GST Output Tax Payable', owner: 'Tax Liabilities', meta: '₹1,92,400', status: 'LIABILITY' },
        { id: '4', code: '4010', title: 'Sales Revenue', owner: 'Operating Income', meta: '₹28,00,000', status: 'REVENUE' },
      ]}
    />
  );
}
