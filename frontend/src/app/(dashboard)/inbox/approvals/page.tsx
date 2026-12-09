import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ApprovalsPage() {
  return (
    <HorizonModuleView
      title="Approvals"
      description="Review and action pending purchase orders, leave requests, and expense claims."
      moduleLabel="Inbox"
      moduleHref="/inbox/approvals"
      createLabel="New approval"
      statuses={['PENDING', 'APPROVED', 'RETURNED']}
      columnsLabels={['Ref #', 'Request', 'Requester', 'Amount / Scope']}
      initialRows={[
        { id: '1', code: 'APR-101', title: 'PO-2026-0012 · Server Rack Upgrade', owner: 'Rahul Verma', meta: '₹87,500 · Purchasing', status: 'PENDING' },
        { id: '2', code: 'APR-102', title: 'Leave Request · 4 Days Annual', owner: 'Pooja Sharma', meta: 'Dec 28 – Dec 31', status: 'PENDING' },
        { id: '3', code: 'APR-103', title: 'Travel Expense · Client Demo BLR', owner: 'Aditya Roy', meta: '₹14,200 · Travel', status: 'APPROVED' },
        { id: '4', code: 'APR-104', title: 'Quotation Discount > 15%', owner: 'Sneha Patel', meta: '18% · Tata Enterprise', status: 'RETURNED' },
      ]}
    />
  );
}
