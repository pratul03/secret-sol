import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function TemplatesSettingsPage() {
  return (
    <HorizonModuleView
      title="Templates"
      description="Email, GST Invoice PDF, Payslip PDF, and Offer Letter templates with variables."
      moduleLabel="Settings"
      moduleHref="/settings"
      createLabel="New template"
      statuses={['ACTIVE', 'DRAFT']}
      columnsLabels={['Tpl #', 'Template Name', 'Channel', 'Theme']}
      initialRows={[
        { id: '1', code: 'TPL-INV', title: 'GST Tax Invoice PDF', owner: 'PDF Service', meta: 'solERP Horizon', status: 'ACTIVE' },
        { id: '2', code: 'TPL-PAY', title: 'Monthly Statutory Payslip', owner: 'PDF + Email', meta: 'solERP Horizon', status: 'ACTIVE' },
      ]}
    />
  );
}
