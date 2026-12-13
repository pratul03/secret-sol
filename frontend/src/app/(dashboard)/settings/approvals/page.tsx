import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ApprovalRulesPage() {
  return (
    <HorizonModuleView
      title="Approval rules"
      description="Multi-level approval thresholds for Purchase Orders, Quotations, Leave, and Expenses."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="New rule"
      statuses={['ACTIVE', 'PAUSED']}
      columnsLabels={['Rule #', 'Trigger Condition', 'Approver Role', 'Module']}
      initialRows={[
        { id: '1', code: 'APR-R1', title: 'PO Total > ₹50,000', owner: 'FINANCE_HEAD', meta: 'Purchasing', status: 'ACTIVE' },
        { id: '2', code: 'APR-R2', title: 'Quotation Discount > 15%', owner: 'SALES_DIRECTOR', meta: 'Sales', status: 'ACTIVE' },
      ]}
    />
  );
}
