import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function AccountsPage() {
  return (
    <HorizonModuleView
      title="Accounts"
      description="Shared customer and enterprise account master across CRM, Sales, and Finance."
      moduleLabel="CRM"
      moduleHref="/crm/leads"
      apiEndpoint="/parties?type=CUSTOMER"
      readOnly
      statuses={['ACTIVE', 'PROSPECT', 'ON_HOLD']}
      columnsLabels={['Account #', 'Company Name', 'Account Owner', 'Industry / City']}
      initialRows={[
        { id: '1', code: 'ACC-101', title: 'Tata Enterprise Ltd', owner: 'Aditya Roy', meta: 'Manufacturing · Mumbai', status: 'ACTIVE' },
        { id: '2', code: 'ACC-102', title: 'Reliance Retail Corp', owner: 'Sneha Patel', meta: 'Retail · Navi Mumbai', status: 'ACTIVE' },
        { id: '3', code: 'ACC-103', title: 'Infosys BPO Services', owner: 'Rahul Verma', meta: 'IT Services · Bengaluru', status: 'PROSPECT' },
      ]}
    />
  );
}
