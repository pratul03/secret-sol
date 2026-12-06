import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CurrenciesPage() {
  return (
    <HorizonModuleView
      title="Currencies"
      description="Multi-currency exchange rates, base INR configuration, and FX revaluation."
      moduleLabel="Finance"
      moduleHref="/accounting/journals"
      createLabel="Add currency"
      statuses={['BASE', 'ACTIVE']}
      columnsLabels={['ISO', 'Currency Name', 'Symbol', 'Exchange Rate']}
      initialRows={[
        { id: '1', code: 'INR', title: 'Indian Rupee', owner: '₹', meta: '1.0000 (Base)', status: 'BASE' },
        { id: '2', code: 'USD', title: 'US Dollar', owner: '$', meta: '84.6500 INR', status: 'ACTIVE' },
        { id: '3', code: 'EUR', title: 'Euro', owner: '€', meta: '89.2000 INR', status: 'ACTIVE' },
      ]}
    />
  );
}
