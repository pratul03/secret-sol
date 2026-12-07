import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ContactsPage() {
  return (
    <HorizonModuleView
      title="Contacts"
      description="Key decision makers, billing contacts, and stakeholders linked to customer accounts."
      moduleLabel="CRM"
      moduleHref="/crm/leads"
      apiEndpoint="/crm/contacts"
      readOnly
      statuses={['PRIMARY', 'ACTIVE', 'INACTIVE']}
      columnsLabels={['Contact #', 'Full Name', 'Account', 'Email / Phone']}
      initialRows={[
        { id: '1', code: 'CNT-101', title: 'Vikram Singhania', owner: 'Tata Enterprise Ltd', meta: 'vikram@tata-enterprise.com', status: 'PRIMARY' },
        { id: '2', code: 'CNT-102', title: 'Ananya Deshmukh', owner: 'Reliance Retail Corp', meta: 'procurement@relianceretail.com', status: 'ACTIVE' },
        { id: '3', code: 'CNT-103', title: 'Suresh Menon', owner: 'Infosys BPO Services', meta: 'suresh.menon@infosys.com', status: 'ACTIVE' },
      ]}
    />
  );
}
