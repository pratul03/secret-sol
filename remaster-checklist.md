# solERP Horizon — Remaster Screen & Feature Checklist

> **Source of truth:** [Screen-index.csv](file:///Users/pratulmakar/Developer/one-erp/solERP-Web-Figma/Screen-index.csv) (125 web destinations + 8 dark-mode variants = 133 Figma frames) compared against `frontend/src/app/` and `backend/src/`.

## Summary
- **Built & Routed:** ~26 destinations (+ dark-mode theme support across the app)
- **Remaining to Build:** ~99 destinations (including dedicated sub-pages, Field Service module, Employee & Customer Portals, and granular Finance/Inventory/Manufacturing/Logistics/Settings screens)

---

## Module-by-Module Checklist

### Overview, Inbox & Calendar
- [x] `001` **Overview** (`/dashboard`)
- [x] `002` **Approvals** (`/inbox/approvals`)
- [x] `003` **Notifications** (`/inbox/notifications`)
- [x] `004` **My tasks** (`/inbox/tasks`)
- [x] `005` **Calendar** (`/calendar`)

### CRM
- [x] `006` **Pipeline** (`/crm/deals`)
- [x] `007` **Leads** (`/crm/leads`)
- [x] `008` **Accounts** (`/crm/accounts`)
- [x] `009` **Contacts** (`/crm/contacts`) *(backend exists in `crm/contacts`, UI page missing)*
- [x] `010` **Activities** (`/crm/activities`) *(backend exists in `crm/activities`, UI page missing)*
- [x] `011` **Contracts** (`/crm/contracts`)
- [x] `012` **Renewals** (`/crm/renewals`)

### Sales
- [x] `013` **Quotations** (`/sales/quotations`) *(backend exists in `erp/sales`, UI page missing)*
- [x] `014` **Sales orders** (`/sales/orders`)
- [x] `015` **Delivery notes** (`/sales/delivery-notes`) *(backend exists in `erp/sales`, UI page missing)*
- [x] `016` **Invoices** (`/sales/invoices`)
- [x] `017` **Credit notes** (`/sales/credit-notes`) *(backend exists in `erp/sales`, UI page missing)*
- [x] `018` **Receipts** (`/sales/receipts`)
- [x] `019` **Price lists** (`/sales/price-lists`)

### Field Service *(New Module — Backend + UI Needed)*
- [x] `020` **Dispatch** (`/field-service/dispatch`)
- [x] `021` **Schedule** (`/field-service/schedule`)
- [x] `022` **Work orders** (`/field-service/work-orders`)
- [x] `023` **Support tickets** (`/field-service/tickets`)
- [x] `024` **Sites** (`/field-service/sites`)
- [x] `025` **Assets** (`/field-service/assets`)
- [x] `026` **Maintenance** (`/field-service/maintenance`)
- [x] `027` **Inspections** (`/field-service/inspections`)
- [x] `028` **Service reports** (`/field-service/reports`)
- [x] `029` **Engineers** (`/field-service/engineers`)
- [x] `030` **SLA monitor** (`/field-service/sla`)

### Inventory
- [x] `031` **Stock / Products** (`/inventory/products`)
- [x] `032` **Warehouses** (`/inventory/warehouses`) *(backend exists, needs dedicated page)*
- [x] `033` **Transfers** (`/inventory/transfers`)
- [x] `034` **Reservations** (`/inventory/reservations`)
- [x] `035` **Serial numbers** (`/inventory/serial-numbers`)
- [x] `036` **Batches** (`/inventory/batches`)
- [x] `037` **Cycle counts** (`/inventory/cycle-counts`)
- [x] `038` **Returns** (`/inventory/returns`)
- [x] `039` **Tools** (`/inventory/tools`)

### Purchasing
- [x] `040` **Requisitions** (`/purchase/requisitions`)
- [x] `041` **Supplier quotes** (`/purchase/quotes`)
- [x] `042` **Purchase orders** (`/purchase/orders`)
- [x] `043` **Goods receipts (GRN)** (`/purchase/receipts`) *(backend exists, needs dedicated page)*
- [x] `044` **Vendor bills** (`/purchase/bills`) *(backend exists, needs dedicated page)*
- [x] `045` **Suppliers** (`/purchase/suppliers`)
- [x] `046` **Debit notes** (`/purchase/debit-notes`)

### Finance
- [x] `047` **General ledger** (`/accounting/ledger`)
- [x] `048` **Journals** (`/accounting/journals`)
- [x] `049` **Chart of accounts** (`/accounting/accounts`) *(backend exists, needs dedicated page)*
- [x] `050` **Receivables** (`/accounting/receivables`)
- [x] `051` **Payables** (`/accounting/payables`)
- [x] `052` **Bank reconciliation** (`/accounting/bank-reconciliation`)
- [x] `053` **Cash flow** (`/accounting/cash-flow`)
- [x] `054` **Budgets** (`/accounting/budgets`)
- [x] `055` **Fixed assets** (`/accounting/fixed-assets`)
- [x] `056` **Taxes** (`/accounting/taxes`)
- [x] `057` **Period close** (`/accounting/period-close`)
- [x] `058` **Currencies** (`/accounting/currencies`)

### HRMS
- [x] `059` **Employees** (`/hrms/employees`)
- [x] `060` **Attendance** (`/hrms/attendance`)
- [x] `061` **Shifts** (`/hrms/shifts`) *(backend exists in `hrms/shifts`, currently modal in Attendance)*
- [x] `062` **Leave** (`/hrms/leave`)
- [x] `063` **Expenses** (`/hrms/expenses`)
- [x] `064` **Payroll** (`/hrms/payroll`)
- [x] `065` **Payslips** (`/hrms/payslips`)
- [x] `066` **Hiring** (`/hrms/recruitment`)
- [x] `067` **Candidates** (`/hrms/candidates`)
- [x] `068` **Onboarding** (`/hrms/onboarding`)
- [x] `069` **Offboarding** (`/hrms/offboarding`)
- [x] `070` **Performance** (`/hrms/performance`)
- [x] `071` **Training** (`/hrms/training`)
- [x] `072` **Certifications** (`/hrms/certifications`)
- [x] `073` **Departments** (`/hrms/departments`)

### Projects
- [x] `074` **Projects** (`/projects`)
- [x] `075` **Task board** (`/projects/tasks`)
- [x] `076` **Milestones** (`/projects/milestones`)
- [x] `077` **Timesheets** (`/projects/timesheets`)
- [x] `078` **Project costs** (`/projects/costs`)

### Manufacturing
- [x] `079` **Production orders** (`/manufacturing/orders`)
- [x] `080` **Bill of materials** (`/manufacturing/bom`) *(backend exists, needs dedicated page)*
- [x] `081` **Work centers** (`/manufacturing/work-centers`)
- [x] `082` **Routing** (`/manufacturing/routing`)
- [x] `083` **Material planning (MRP)** (`/manufacturing/mrp`)
- [x] `084` **Quality checks** (`/manufacturing/quality`)
- [x] `085` **Scrap** (`/manufacturing/scrap`)

### Logistics
- [x] `086` **Shipments** (`/logistics/shipments`)
- [x] `087` **Trips** (`/logistics/trips`)
- [x] `088` **Vehicles** (`/logistics/vehicles`)
- [x] `089` **Drivers** (`/logistics/drivers`)
- [x] `090` **Proof of delivery** (`/logistics/pod`)
- [x] `091` **Return pickups** (`/logistics/returns`)

### Reports & Ask solERP
- [x] `092` **Insights** (`/analytics/overview`)
- [x] `093–095` **Profit & loss / Balance sheet / Trial balance** (`/accounting/reports` — combined; needs separate dedicated routes if matching 1:1)
- [x] `096` **Service metrics** (`/reports/service-metrics`)
- [x] `097` **Sales forecast** (`/reports/sales-forecast`)
- [x] `098` **Report builder** (`/reports/builder`)
- [x] `099` **Scheduled reports** (`/reports/scheduled`)
- [x] `100` **Ask solERP** (`/ask`)

### Portals
- [x] `101` **My workspace** (`/portal`)
- [x] `102` **My attendance** (`/portal/attendance`)
- [x] `103` **My leave** (`/portal/leave`)
- [x] `104` **My expenses** (`/portal/expenses`)
- [x] `105` **My payslips** (`/portal/payslips`)
- [x] `106` **Customer portal** (`/customer-portal`)
- [x] `107` **My tickets** (`/customer-portal/tickets`)
- [x] `108` **My invoices** (`/customer-portal/invoices`)
- [x] `109` **Careers** (`/careers`, `/careers/[id]`)

### Settings & Auth
- [x] `110` **Organization** (`/settings`)
- [x] `111` **Branches** (`/settings/branches`) *(currently card inside `/settings`)*
- [x] `112` **Users** (`/settings/users`)
- [x] `113` **Roles** (`/rbac`)
- [x] `114` **Security** (`/settings/security`)
- [x] `115` **Modules** (`/settings` → Modules tab)
- [x] `116` **Approval rules** (`/settings/approvals`)
- [x] `117` **Templates** (`/settings/templates`)
- [x] `118` **Custom fields** (`/settings/custom-fields`)
- [x] `119` **Numbering** (`/settings/numbering`)
- [x] `120` **Integrations** (`/settings/integrations`)
- [x] `121` **API keys** (`/settings/api-keys`)
- [x] `122` **Webhooks** (`/settings/webhooks`)
- [x] `123` **Audit log** (`/settings/audit-log`) *(backend exists in `core/audit`, UI page missing)*
- [x] `124` **Preferences** (`/settings` → Theme & Preferences tab)
- [x] `125` **Sign in** (`/login`)

### Dark Mode Theme (`126–133`)
- [x] **Horizon Dark Mode** (`globals.css` `.dark` + `AnimatedThemeToggler` across all routes)
