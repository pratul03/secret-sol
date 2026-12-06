import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function GeneralLedgerPage() {
  return (
    <HorizonModuleView
      title="General ledger"
      description="Traceable double-entry ledger postings across Sales, Purchasing, Payroll, and Inventory."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      readOnly
      statuses={['POSTED', 'RECONCILED']}
      columnsLabels={['Entry #', 'Account / Narration', 'Source Module', 'Debit / Credit']}
      initialRows={[
        { id: '1', code: 'GL-9012', title: '4010 Sales Revenue · INV-2026-0042', owner: 'Sales', meta: 'Cr ₹1,00,000', status: 'POSTED' },
        { id: '2', code: 'GL-9013', title: '2020 GST Output Tax · INV-2026-0042', owner: 'Sales', meta: 'Cr ₹18,000', status: 'POSTED' },
        { id: '3', code: 'GL-9014', title: '1020 HDFC Bank · RCP-2026-091', owner: 'Receipts', meta: 'Dr ₹1,18,000', status: 'RECONCILED' },
      ]}
    />
  );
}
