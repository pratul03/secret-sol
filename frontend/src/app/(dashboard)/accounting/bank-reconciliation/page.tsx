import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function BankReconciliationPage() {
  return (
    <HorizonModuleView
      title="Bank reconciliation"
      description="Match imported bank statement lines against ledger receipts and vendor payments."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      createLabel="Import statement"
      statuses={['MATCHED', 'UNMATCHED', 'RECONCILED']}
      columnsLabels={['Txn #', 'Bank Description', 'Account', 'Amount']}
      initialRows={[
        { id: '1', code: 'BNK-771', title: 'NEFT/INFOSYS/INV-0042', owner: 'HDFC Current · 8821', meta: '+₹1,18,000', status: 'MATCHED' },
        { id: '2', code: 'BNK-772', title: 'IMPS/RELIANCE/PO-0012', owner: 'HDFC Current · 8821', meta: '-₹87,500', status: 'UNMATCHED' },
      ]}
    />
  );
}
