import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function BalanceSheetPage() {
  return (
    <HorizonModuleView
      title="Balance sheet"
      description="Statement of financial position across assets, liabilities, and owner equity."
      moduleLabel="Reports"
      moduleHref="/analytics/overview"
      readOnly
      statuses={['ASSET', 'LIABILITY', 'EQUITY']}
      columnsLabels={['Code', 'Balance Sheet Item', 'Classification', 'Closing Balance']}
      initialRows={[
        { id: '1', code: '1000', title: 'Cash, Bank & Receivables', owner: 'Current Assets', meta: '₹42,65,000', status: 'ASSET' },
        { id: '2', code: '1040', title: 'Inventory & Fixed Assets', owner: 'Non-Current & Stock', meta: '₹31,10,000', status: 'ASSET' },
        { id: '3', code: '2000', title: 'Payables, GST & Statutory Dues', owner: 'Current Liabilities', meta: '₹14,25,000', status: 'LIABILITY' },
        { id: '4', code: '3000', title: 'Share Capital & Retained Earnings', owner: 'Equity', meta: '₹59,50,000', status: 'EQUITY' },
      ]}
    />
  );
}
