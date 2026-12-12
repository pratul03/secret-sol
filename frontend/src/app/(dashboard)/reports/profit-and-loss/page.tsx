import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ProfitAndLossPage() {
  return (
    <HorizonModuleView
      title="Profit and loss"
      description="Income statement summarizing operating revenue, COGS, expenses, and net profit."
      moduleLabel="Reports"
      moduleHref="/analytics/overview"
      readOnly
      statuses={['REVENUE', 'EXPENSE', 'NET_PROFIT']}
      columnsLabels={['Account #', 'Line Item', 'Category', 'YTD Amount']}
      initialRows={[
        { id: '1', code: '4010', title: 'Sales Revenue', owner: 'Operating Income', meta: '₹28,40,000', status: 'REVENUE' },
        { id: '2', code: '5010', title: 'Cost of Goods Sold (COGS)', owner: 'Direct Cost', meta: '₹11,20,000', status: 'EXPENSE' },
        { id: '3', code: '6010', title: 'Payroll & Operating Expenses', owner: 'Operating Expense', meta: '₹6,80,000', status: 'EXPENSE' },
        { id: '4', code: 'NET', title: 'Net Operating Profit', owner: 'Bottom Line', meta: '₹10,40,000 (36.6%)', status: 'NET_PROFIT' },
      ]}
    />
  );
}
