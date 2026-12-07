import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function RenewalsPage() {
  return (
    <HorizonModuleView
      title="Renewals"
      description="Track upcoming contract renewals, AMC expiries, and recurring subscription uplifts."
      moduleLabel="CRM"
      moduleHref="/crm/leads"
      createLabel="New renewal"
      statuses={['UPCOMING', 'RENEWED', 'AT_RISK']}
      columnsLabels={['Contract #', 'Customer', 'Owner', 'Renewal Date / Value']}
      initialRows={[
        { id: '1', code: 'RNW-101', title: 'Tata Enterprise · Annual AMC', owner: 'Aditya Roy', meta: 'Jan 15, 2027 · ₹4,80,000', status: 'UPCOMING' },
        { id: '2', code: 'RNW-102', title: 'Dell India · Support Retainer', owner: 'Sneha Patel', meta: 'Feb 01, 2027 · ₹2,40,000', status: 'RENEWED' },
        { id: '3', code: 'RNW-103', title: 'Meridian Textiles · License', owner: 'Rahul Verma', meta: 'Dec 30, 2026 · ₹1,20,000', status: 'AT_RISK' },
      ]}
    />
  );
}
