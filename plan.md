# BizCore: ERP + CRM + HRMS Platform

**Working name:** BizCore (change freely)
**Document version:** 1.0, 19 Nov 2026
**Owner:** Pratul Makar
**Purpose:** a single reference for building the base product, from tech stack to phase-wise delivery, so development can start immediately.

---

## Table of contents

1. Vision, positioning and principles
2. Tech stack and decisions
3. Repository and folder strategy
4. Application architecture
5. Backend design principles and structure
6. Frontend design principles and structure
7. Data model conventions and master data
8. Modules and feature catalog
9. Phase-wise delivery plan
10. Client customization and fork strategy
11. Deployment, infrastructure and operations
12. Security and compliance
13. Quality, testing and engineering process
14. First 30 days
15. Risks and open decisions
16. Appendices
17. Numeric feature codes (module gating)
18. Ask AI — smart questions engine
19. Indian market integrations and product gaps
20. Communication integrations (Outlook, Gmail, WhatsApp, custom)

---

## 1. Vision, positioning and principles

### 1.1 Vision
One integrated business system for small and medium companies, with HR, CRM, sales, inventory, purchase, manufacturing, logistics, accounting and analytics in a single product, easy to use and customizable per client, at a price below the big SaaS suites.

### 1.2 Target customers
- Small and medium businesses with 10 to 200 employees
- First verticals to consider: trading and distribution, small manufacturing, service and agency businesses
- Buyers who are tired of paying for a bundle of separate apps (separate tools for HR, CRM, inventory, accounting) that don't share data

### 1.3 Positioning against Zoho-style suites
| Their weakness | Our answer |
|---|---|
| Many separate products, extra cost per app | One system, modules switched on per client |
| Complex setup, steep learning curve | Opinionated defaults, guided onboarding, simple screens |
| Hard to customize beyond their limits | Source-level customization per client fork plus config |
| Data lives in their cloud only | Dedicated deployment, region of the client's choice |
| Generic | Local compliance built in (GST, PF, ESI, TDS for India) |

Do not try to match every feature. Win on simplicity, integration, speed of customization and support.

### 1.4 Product principles
1. **One data model.** A customer, vendor, employee, product or document exists once and is reused by every module.
2. **Modules are switchable.** Each client enables only what they use, identified by **numeric feature codes** (see section 17), and the UI hides the rest.
3. **Configuration before code.** Custom fields, workflows, templates and permissions are configurable without a deploy.
4. **Everything is auditable.** Who changed what and when, on every business record.
5. **Everything is permissioned.** Role-based permissions at module, action and field level.
6. **Opinionated and simple.** Few clicks, good defaults, bulk actions, keyboard friendly.
7. **Upgradable forks.** Client customizations live in clearly separated places so base upgrades merge cleanly.

---

## 2. Tech stack and decisions

### 2.1 Summary
| Layer | Choice | Notes |
|---|---|---|
| Backend framework | **NestJS** (TypeScript, strict) | Modular monolith, DI, guards, interceptors |
| Database | **PostgreSQL 16+** | ACID, relational, JSONB for custom fields |
| ORM and migrations | **Prisma** (multi-file schema, one file per module) | Raw SQL via `$queryRaw` for reports and accounting |
| Cache and queues | **Redis** + **BullMQ** | Jobs, rate limits, short-lived cache |
| Object storage | **AWS S3** with **signed URLs** | PDFs, images, documents, exports |
| Email | **AWS SES** (or SMTP per client) | Templated emails, queued sending |
| PDF generation | HTML to PDF via **Playwright/Puppeteer** (or pdfmake) | Invoices, payslips, quotations, contracts |
| Search | Postgres full-text search and trigram first | OpenSearch only if needed later |
| Frontend framework | **Next.js** (App Router) + TypeScript | Reuse your existing component library |
| UI | Tailwind CSS + shadcn/ui style primitives | Large modular UI, theme tokens per client |
| Client state | **Zustand** | Session, UI preferences, tenant config, feature stores |
| Server state | **TanStack Query** | Fetching, caching, mutations |
| Forms and validation | React Hook Form + **Zod** | Same rules reflected from backend DTOs |
| Tables and charts | TanStack Table, Recharts | Data grids, dashboards |
| Auth | JWT in **httpOnly cookies** (access + refresh with rotation) | No tokens in localStorage |
| API style | REST + OpenAPI (Swagger) | Frontend client generated from the spec |
| Deployment | **AWS** (EC2 + Docker Compose per client to start; ECS later) | See section 11 |
| CI/CD | GitHub Actions | Lint, test, build, deploy |
| Monitoring | CloudWatch, Sentry, pino structured logs | Health endpoints, alerts |

### 2.2 Why PostgreSQL over MongoDB
ERP data is relational and transactional. An invoice, a stock movement and a ledger entry must succeed or fail together (ACID). Foreign keys and constraints prevent bad data, and joins make reporting simple. JSONB covers the flexible fields that clients add. MongoDB is not used in v1.

### 2.3 Why NestJS over Spring Boot
- One language across backend and frontend, and shared validation thinking (Zod on the client, class-validator on the server)
- Reuse of your existing HRMS code (tenant context, RBAC, audit, PDF engine)
- Faster iteration for a product customized per client
- Built-in modules, dependency injection and guards give the structure needed for a large modular monolith

### 2.4 Decisions to lock early
- Primary keys: **UUID v7** (sortable) for all tables
- Money: `numeric(18,4)` in the database and `decimal.js` in code, never floating point
- Time: store UTC (`timestamptz`), display in the company's timezone
- Soft delete: `deletedAt` on business records, hard delete only for temporary data
- Concurrency: optimistic locking with a `version` column on records that users edit simultaneously
- Document numbers (invoice, PO, employee code): a numbering service with per-company, per-year sequences and gapless guarantees where law requires it

---

## 3. Repository and folder strategy

No monorepo tooling. The backend and frontend are separate folders (and can be separate repositories) so each has its own principles, dependencies, tests, CI and deployment.

```
bizcore-base/
├── backend/            # NestJS API (own package.json, own CI)
├── frontend/           # Next.js app (own package.json, own CI)
├── deploy/             # docker-compose templates, Caddy/Nginx config, scripts, .env.examples
├── docs/               # this plan, ADRs (architecture decision records), runbooks, API notes
└── README.md
```

### 3.1 Sharing contracts without a monorepo
- The backend publishes an **OpenAPI spec** (`/api/docs-json`).
- The frontend generates a typed API client from it (for example with `openapi-typescript` and a thin fetch wrapper) with an npm script `pnpm generate:api`.
- Validation schemas on the frontend are written with Zod and kept aligned with backend DTOs. Contract tests catch drift.
- Shared enums and permission keys are exposed by the backend through an endpoint (`/meta/enums`, `/meta/permissions`) and generated into the frontend at build time.

### 3.2 Branching and releases
- `main` is always releasable. Feature work happens in short-lived branches and pull requests.
- Base releases are tagged `vMAJOR.MINOR.PATCH` (semantic versioning), and each client fork records its `BASE_VERSION`.
- Conventional commits (`feat:`, `fix:`, `chore:`) generate a changelog.

---

## 4. Application architecture

### 4.1 Style
A **modular monolith**: one deployable backend, divided into strictly separated modules with clear public interfaces. This keeps deployment simple per client and avoids premature microservices, while leaving a path to split modules later.

### 4.2 High-level diagram

```
                  Browser (Next.js app)                  Mobile web / PWA (punch in/out)
                          |                                         |
                          +-----------------+-----------------------+
                                            |
                                   HTTPS (Caddy / ALB)
                                            |
                         +------------------+------------------+
                         |   NestJS API (REST, OpenAPI)        |
                         |   Guards: Auth > Tenant/Company >   |
                         |   Permission > Feature flag         |
                         |-------------------------------------|
                         |  Core: auth, RBAC, audit, events,   |
                         |  workflow, custom fields, numbering,|
                         |  templates, files, notifications    |
                         |-------------------------------------|
                         |  Modules: HRMS | CRM | Sales |      |
                         |  Inventory | Purchase | Mfg |       |
                         |  Logistics | Accounting | Projects | |
                         |  Analytics | Ask AI (code 900)      |
                         +--+----------+----------+------------+
                            |          |          |
                       PostgreSQL    Redis       S3 (signed URLs)
                                       |
                              BullMQ workers (same codebase, separate process)
                              email, PDF, imports, reports, scheduled jobs
                                       |
                                      SES / SMTP / WhatsApp / SMS providers
```

### 4.3 Layers inside each module
```
Controller (HTTP, DTO validation, permission decorators)
   -> Service (use cases, business rules, transactions)
      -> Repository (Prisma queries only, no business logic)
      -> Domain events (emitted after commit)
   -> Other modules only through their exported Service interface or events
```

### 4.4 Module boundary rules
1. A module never imports another module's repository or entities, only its exported **service interface** or subscribes to its **events**.
2. Cross-module reads go through query services (for example `ContactsQueryService.getById()`).
3. Cross-module workflows use **domain events** (for example `deal.won` leads Sales to create a sales order draft).
4. No circular dependencies. Core never depends on feature modules.
5. A module can be disabled by config: its routes, menu entries, jobs and event listeners are not registered.

### 4.5 Core platform services (shared by all modules)
| Service | Responsibility |
|---|---|
| Auth | Login, refresh rotation, password policy, MFA (TOTP) later, SSO (Google/Microsoft) later |
| RBAC | Roles, permissions (`module.resource.action`), data scope (own, team, branch, company, all), field-level rules |
| Company context | Multi-company and multi-branch scoping on every query |
| Audit | Append-only change log: actor, action, entity, before/after, IP, timestamp |
| Events | In-process domain event bus (outbox pattern for reliable delivery to queues) |
| Workflow engine | Configurable approval chains and state machines per document type |
| Custom fields | Per-entity field definitions stored in config, values in a `customFields` JSONB column |
| Numbering | Sequences with prefixes and fiscal-year reset |
| Templates | Email, PDF and notification templates with variables, preview and versioning |
| Files | Upload, virus scan hook, metadata, folders, signed URL download, access control |
| Notifications | In-app, email, push, WhatsApp/SMS hooks, user preferences, digests |
| Jobs | BullMQ queues, retries, schedules, dead-letter handling |
| Feature registry | Numeric feature codes, dependency validation, licensed vs enabled, per-layer guards (`@RequireFeature`) |
| Settings | Company profile, fiscal year, currency, tax settings, working hours, branding |
| Import/export | CSV and Excel import with validation preview, export with saved filters |
| Search | Global search across key entities |
| Webhooks and API keys | Outbound events to client systems, scoped keys for integrations |

### 4.6 File storage flow (S3 with signed URLs)
1. The client asks the API to upload (`POST /files/upload-url` with name, type, size, entity reference).
2. The API checks permissions and size and type limits, creates a `File` record in status `PENDING`, and returns a short-lived pre-signed PUT URL.
3. The browser uploads directly to S3 (the API never proxies large files).
4. The browser confirms (`POST /files/:id/complete`), and the API verifies the object, marks it `READY`, and optionally queues a virus scan and thumbnail job.
5. To view or download, the API checks permission and returns a pre-signed GET URL valid for a few minutes.
6. Keys use `company/{companyId}/{module}/{yyyy}/{uuid}-{safeName}`. Buckets are private with encryption at rest and no public access.

### 4.7 Authentication flow (cookies)
- Login returns no tokens in the body. The API sets `access_token` (15 minutes) and `refresh_token` (7 days, rotated on use) as `httpOnly`, `Secure`, `SameSite=Lax` cookies on the app domain.
- The frontend and API share a parent domain (for example `app.client.com` and `api.client.com`) so cookies work without third-party issues.
- Mutating requests send a CSRF header (double-submit token), validated by the API.
- Next.js `middleware.ts` only checks for session cookie presence and redirects to login. The real authorization happens in the API.
- Zustand holds **non-sensitive** session data only: user profile, roles, permission keys, enabled modules, UI preferences. Never tokens.

### 4.8 API conventions
- Base path `/api/v1`. Resources are plural nouns. Standard actions use HTTP verbs, business actions use sub-resources (`POST /invoices/:id/send`).
- Pagination: cursor or `page`/`pageSize` with `total`. Filtering and sorting through query parameters, with a whitelist per resource.
- Error format:
```json
{ "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Invalid email" }], "traceId": "..." }
```
- Idempotency keys on create endpoints that handle money or stock (`Idempotency-Key` header).
- Rate limiting per IP and per user. Request IDs propagated into logs.

### 4.9 Portals
- **Employee portal** (self-service): payslips, attendance and punch, leave, documents, profile requests, helpdesk, announcements. Same Next.js app, separate route group and layout, role `employee`, mobile-first and installable as a PWA.
- **Customer portal** (later phase): quotations, invoices, tickets, documents.
- **Vendor portal** (optional): POs, invoices, delivery status.
- Portals only call a restricted set of `/portal/*` endpoints with their own permission scope.

---

## 5. Backend design principles and structure

### 5.1 Principles
1. Thin controllers, fat services, dumb repositories.
2. Every request passes through the guard chain: authentication, company context, permission, feature flag.
3. DTOs validate all input (class-validator). Responses use explicit response DTOs, never raw database rows.
4. Business transactions are wrapped in a single database transaction. Domain events are emitted **after** commit using an outbox table.
5. No business logic in controllers, repositories or Prisma middleware.
6. Every table has `companyId` (even if the client is single-tenant), so the data model supports multi-company and a later shared deployment.
7. All list endpoints are paginated, filtered with whitelisted fields, and permission-scoped.
8. Config comes from validated environment variables (zod) and the settings tables, never read directly from `process.env` in modules.
9. Errors are typed domain exceptions mapped to the standard error format.
10. Long or heavy work (PDF, import, email, reports) runs in queues, not in the request.

### 5.2 Folder structure
```
backend/
├── prisma/
│   ├── schema/                    # multi-file schema, one file per module
│   │   ├── core.prisma  hrms.prisma  crm.prisma  sales.prisma ...
│   ├── migrations/                # base migrations (never edited by client forks)
│   └── seed/                      # roles, permissions, default templates, demo data
├── src/
│   ├── main.ts                    # bootstrap, swagger, global pipes and filters
│   ├── app.module.ts              # registers core + enabled modules
│   ├── config/                    # env validation, module registry
│   ├── core/
│   │   ├── auth/  rbac/  company/  audit/  events/  outbox/
│   │   ├── workflow/  custom-fields/  numbering/  templates/
│   │   ├── files/  notifications/  jobs/  feature-flags/
│   │   ├── settings/  import-export/  search/  webhooks/
│   │   └── common/                # decorators, guards, interceptors, filters, utils, base classes
│   ├── modules/
│   │   ├── hrms/
│   │   │   ├── employees/  attendance/  leave/  payroll/  performance/
│   │   │   ├── recruitment/  assets/  expenses/  helpdesk/  portal/
│   │   ├── crm/        { leads, contacts, accounts, deals, activities, quotations, contracts, campaigns, tickets }
│   │   ├── sales/      { orders, invoices, payments, credit-notes }
│   │   ├── inventory/  { products, warehouses, stock, batches, counts }
│   │   ├── purchase/   { vendors, rfq, orders, grn, bills }
│   │   ├── manufacturing/ { bom, routing, work-centers, production, quality }
│   │   ├── logistics/  { shipments, carriers, trips, returns }
│   │   ├── accounting/ { coa, journals, ledger, banking, taxes, reports }
│   │   ├── projects/   { projects, tasks, timesheets }
│   │   ├── analytics/  { dashboards, reports, scheduled-reports }
│   │   └── ask/        { engine, registry, parsers, conversations, feedback }
│   └── custom/                    # client-specific extensions (empty in base, see section 10)
├── test/                          # e2e tests
├── Dockerfile
└── package.json
```

### 5.3 Module internal structure
```
modules/crm/deals/
├── deals.module.ts
├── deals.controller.ts            # routes, DTO binding, @RequirePermission('crm.deals.read')
├── deals.service.ts               # use cases and rules
├── deals.repository.ts            # Prisma access only
├── dto/                           # create, update, query, response DTOs
├── domain/                        # enums, state machine, value objects, pure functions
├── events/                        # deal.created, deal.won, deal.lost (typed payloads)
├── listeners/                     # reactions to events from other modules
├── jobs/                          # processors specific to this module
├── permissions.ts                 # permission keys declared by this module
└── deals.service.spec.ts          # unit tests next to the code
```
Each module also exports a `*.public.ts` file listing the service interfaces other modules may use.

### 5.4 Cross-cutting patterns
- **Outbox pattern:** domain events are written to an `outbox` table inside the transaction, then dispatched by a worker, so events are never lost if a process crashes.
- **State machines:** documents (quotation, order, invoice, PO, leave request) use explicit allowed transitions defined in `domain/`.
- **Soft delete and archiving:** default queries exclude `deletedAt`, with an admin restore option.
- **Stock and ledger writes are append-only:** stock movements and journal entries are never edited, only reversed by a new entry.
- **Background jobs:** retries with exponential backoff, a dead-letter queue, and a jobs dashboard for admins.
- **Caching:** only for read-heavy static data (permissions, settings, enums), invalidated on change.

---

## 6. Frontend design principles and structure

### 6.1 Principles
1. **Feature-based structure.** Each module has its own folder with its API calls, components, hooks, store and schemas.
2. **Server state in TanStack Query, client state in Zustand.** Don't copy API data into Zustand.
3. **Three UI layers:** primitives (buttons, inputs), shared composites (DataTable, FormField, FilterBar, PermissionGate, FileUploader), and feature components.
4. **Permission-aware UI.** Menus, buttons and fields hide or disable based on permission keys, but the backend is always the source of truth.
5. **Config-driven navigation.** Sidebar and routes come from a module registry filtered by `enabledModules` and permissions.
6. **Consistent patterns.** One DataTable pattern (server-side pagination, filters, saved views, bulk actions), one form pattern (React Hook Form + Zod), one confirmation pattern, one empty/error/loading pattern.
7. **Theming through tokens.** Brand colors, logo and fonts per client come from CSS variables loaded from tenant config, with no hardcoded colors in components.
8. **Accessibility and keyboard support** for data-entry heavy screens.
9. **No business rules in the UI** beyond validation and display logic.

### 6.2 Folder structure
```
frontend/
├── src/
│   ├── app/                              # Next.js App Router (routes only, thin)
│   │   ├── (auth)/login  forgot-password  reset-password
│   │   ├── (app)/                        # main authenticated shell
│   │   │   ├── dashboard/
│   │   │   ├── hrms/        employees  attendance  leave  payroll  performance ...
│   │   │   ├── crm/         leads  contacts  deals  quotations  contracts ...
│   │   │   ├── sales/  inventory/  purchase/  manufacturing/  logistics/
│   │   │   ├── accounting/  projects/  analytics/  settings/
│   │   ├── (portal)/                     # employee portal layout (mobile-first)
│   │   │   ├── me/  me/attendance  me/leave  me/payslips  me/documents  me/requests
│   │   └── (customer-portal)/            # later
│   ├── features/
│   │   └── crm/
│   │       ├── api/                      # generated client wrappers and query keys
│   │       ├── components/               # feature-specific UI
│   │       ├── hooks/                    # useDeals, useDealMutations ...
│   │       ├── store/                    # Zustand slice for feature UI state (filters, selection)
│   │       ├── schemas/                  # Zod schemas for forms
│   │       └── types.ts
│   ├── components/
│   │   ├── ui/                           # primitives (Button, Input, Dialog, ...)
│   │   └── shared/                       # DataTable, FormField, PermissionGate, FileUploader, PageHeader ...
│   ├── stores/                           # global Zustand stores: session, ui, tenantConfig
│   ├── lib/                              # api-client, auth helpers, permissions, formatters, query-client
│   ├── config/                           # module registry, navigation, theme tokens
│   ├── hooks/                            # global hooks
│   ├── styles/
│   ├── custom/                           # client-specific overrides (see section 10)
│   └── middleware.ts                     # redirects unauthenticated users
├── public/
└── package.json
```

### 6.3 Frontend rules
- Pages in `app/` only compose feature components. No data logic in route files.
- Every API call goes through the generated client in `lib/api-client`, which handles cookies, CSRF, error mapping and 401 refresh.
- Zustand stores are small and typed, one per concern, and never hold tokens.
- File uploads always use the signed URL flow from section 4.6.
- Forms use the same Zod schema for validation and TypeScript types.
- Money and dates are formatted by shared helpers using the company's currency and timezone.

---

## 7. Data model conventions and master data

### 7.1 Standard columns for business tables
| Column | Type | Purpose |
|---|---|---|
| `id` | uuid (v7) | Primary key |
| `companyId` | uuid | Company scope (indexed, in every query) |
| `branchId` | uuid, nullable | Branch scope where relevant |
| `createdAt`, `updatedAt` | timestamptz | Timestamps |
| `createdBy`, `updatedBy` | uuid | Actor |
| `deletedAt` | timestamptz, nullable | Soft delete |
| `version` | int | Optimistic locking |
| `customFields` | jsonb | Client-defined fields |
| `status` | enum/text | Where the record is in its lifecycle |

### 7.2 Shared master data (the integration backbone)
| Entity | Used by |
|---|---|
| Company, Branch, Department, Designation | All modules |
| User, Role, Permission | All modules |
| **Party** (contact/organization) with roles: customer, vendor, lead, employer-contact | CRM, Sales, Purchase, Accounting, Logistics |
| **Employee** | HRMS, Projects, Expenses, Approvals, Sales owner assignments |
| **Product / Item** with variants, UoM, categories | Sales, Purchase, Inventory, Manufacturing, Accounting |
| **Tax** (GST/VAT rates, HSN/SAC) | Sales, Purchase, Accounting |
| **Currency and exchange rates** | Sales, Purchase, Accounting |
| **Document / File** | Everywhere (attachment on any record) |
| **Address, Bank account** | Party, Employee, Company |
| **Tag, Comment, Activity** | Everywhere |

### 7.3 Integration flows (examples)
```
Lead -> Deal -> Quotation -> (accepted) Sales Order -> Delivery -> Invoice -> Payment -> Ledger entries
Sales Order -> Stock reservation -> Manufacturing Order (if made-to-order) -> Finished goods -> Delivery
Purchase Order -> Goods Receipt (stock in) -> Vendor Bill -> Payment -> Ledger entries
Employee hired -> User account + leave balances + payroll structure
Attendance + Leave -> Payroll run -> Payslips + Journal entry
Expense claim (approved) -> Payroll reimbursement or vendor-style payment -> Ledger
Deal won + Contract signed -> Recurring invoices
```

---

## 8. Modules and feature catalog

Legend: **[MVP]** needed for first client release of that module. **[Later]** planned after.

### 8.1 Core platform
- Companies, branches, departments, designations, fiscal years, currencies **[MVP]**
- Users, roles, permission matrix, data scopes, field-level permissions **[MVP]**
- Audit logs and activity timeline **[MVP]**
- Settings: company profile, branding, locale, tax, working hours **[MVP]**
- Custom fields and custom forms **[MVP]**
- Approval workflows and automation rules **[MVP basic], [Later advanced]**
- Email, PDF and notification templates with variables **[MVP]**
- Document storage (folders, versions, signed URLs, access rules) **[MVP]**
- Notifications: in-app, email **[MVP]**; WhatsApp/SMS/push **[Later]**
- Import/export (CSV, Excel) **[MVP]**
- Global search, saved filters and views, tags, comments and mentions **[MVP]**
- API keys, webhooks, API docs **[Later]**
- MFA and SSO **[Later]**
- Multi-language and RTL **[Later]**

### 8.2 HRMS
- Employee master: profile, job, bank, documents, emergency contacts, history **[MVP]**
- Org chart, reporting lines **[MVP]**
- Onboarding and offboarding checklists **[MVP]**
- Attendance: punch in/out (web and mobile PWA), geo-fence and IP rules, shifts and rosters, regularization requests, overtime **[MVP]**
- Leave: types, policies, accrual, carry forward, balances, holiday calendars, requests and approvals **[MVP]**
- Payroll: salary structures and components, statutory (PF, ESI, professional tax, TDS), arrears, loans and advances, reimbursements, payslips (PDF and email), bank advice file, payroll journal to accounting **[MVP]**
- Form 16, statutory reports and challans **[Later]**
- Performance management: goals/OKRs, review cycles, self and manager reviews, 360 feedback **[Later]**
- Recruitment: job openings, candidate pipeline, interview scheduling, offer letters **[Later]**
- Assets issued to employees, training records, announcements, policy acknowledgements **[Later]**
- Expense claims with receipts and approval chain **[MVP]**
- Helpdesk (HR requests and tickets) **[Later]**
- **Employee portal** (self-service): payslips, attendance and punch, leave, documents, profile change requests, directory **[MVP]**

### 8.3 CRM
- Leads: capture forms, import, assignment rules, scoring, conversion **[MVP]**
- Contacts and accounts (shared Party master) **[MVP]**
- Deals and pipeline stages, forecast **[MVP]**
- Activities: calls, meetings, tasks, notes, reminders **[MVP]**
- Quotations: items, taxes, discounts, versions, approvals, PDF, email, acceptance **[MVP]**
- Contracts: templates, clauses, renewal and expiry alerts, e-sign hooks **[Later] (basic upload and tracking in MVP)**
- Price lists and discount rules **[MVP basic]**
- Email integration (send from the app, log replies) **[Later]**
- Campaigns and email marketing **[Later]**
- Support tickets and SLAs **[Later]**
- Customer portal **[Later]**

### 8.4 Sales and invoicing
- Sales orders, delivery notes **[MVP]**
- Invoices (GST-compliant for India), credit notes, recurring invoices **[MVP]**
- Payments, receipts, partial payments, payment links **[MVP basic]**
- Customer statements, receivable aging, reminders **[MVP]**
- E-invoicing (IRN) and e-way bill integration **[Later]**
- Returns and refunds **[Later]**

### 8.5 Inventory and warehouse
- Products, variants, categories, UoM and conversions, barcodes/QR **[MVP]**
- Warehouses and locations, stock in/out, transfers, adjustments **[MVP]**
- Stock ledger, valuation (FIFO, weighted average), reorder levels and alerts **[MVP]**
- Batch and serial tracking, expiry **[Later]**
- Reservations, stock counts and cycle counting **[Later]**
- Landed cost, putaway and picking, barcode scanning **[Later]**

### 8.6 Purchase and vendors
- Vendors (shared Party master) **[MVP]**
- Purchase requisition, RFQ and comparison **[Later]**
- Purchase orders with approvals **[MVP]**
- Goods receipt (GRN) and stock update **[MVP]**
- Vendor bills, debit notes, three-way match **[MVP basic]**
- Vendor performance, vendor portal **[Later]**

### 8.7 Manufacturing
- Bill of Materials: multi-level, versions, alternates **[MVP]**
- Production orders: material issue, production entry, finished goods, scrap **[MVP]**
- Work centers and routings, operation tracking **[Later]**
- MRP: demand planning and auto purchase or production suggestions **[Later]**
- Quality checks and inspection plans **[Later]**
- Production costing, subcontracting, shop-floor screens **[Later]**

### 8.8 Logistics
- Shipments and delivery tracking, carriers **[MVP basic]**
- Trips, vehicles, drivers, route planning **[Later]**
- Proof of delivery (photo, signature) **[Later]**
- Freight cost allocation, returns (RMA) **[Later]**

### 8.9 Accounting and finance
- Chart of accounts, journals, general ledger, trial balance **[MVP]**
- Accounts receivable and payable, automatic postings from sales, purchase, payroll and inventory **[MVP]**
- Taxes: GST (CGST, SGST, IGST), TDS, GST returns data **[MVP basic]**
- Bank accounts, statement import, reconciliation **[Later]**
- Fixed assets and depreciation, budgets, cost centers **[Later]**
- Multi-currency with revaluation **[Later]**
- Financial statements: P&L, balance sheet, cash flow **[MVP basic]**
- Period closing and lock dates **[MVP]**

### 8.10 Projects and services
- Projects, tasks, milestones **[Later]**
- Timesheets and billable hours, project invoicing **[Later]**
- Project profitability **[Later]**

### 8.11 Analytics and reporting
- Role-based dashboards (sales, HR, inventory, production, finance) **[MVP basic]**
- Standard reports for each module with export **[MVP]**
- Custom report builder and scheduled reports by email **[Later]**
- Data export API and BI connectors **[Later]**

### 8.12 Ask AI — smart questions engine (feature code 900)
- Intent-based NLP pipeline: normalize → split small talk from query → intent match → slot extraction → permission check → handler → formatted answer **[Phase 2.5]**
- Intent registry per module (disabled module's intents disappear automatically)
- Stage 1 (no AI): keyword and fuzzy matching, date parsing, suggestion chips, "did you mean" fallbacks **[Phase 2.5]**
- Stage 2: LLM as classifier only — returns validated JSON (intent + slots), never sees the database **[Later]**
- Stage 3: LLM for summaries and explanations from result data **[Later]**
- Stage 4: text-to-SQL over read-only views behind a feature flag **[Optional, later]**
- Keyboard shortcut (Ctrl+K), chat panel, suggested questions per module, result cards with charts and links
- Safety: read-only database role, permission-scoped, no dynamic SQL from user text, opt-in external AI, per-client token caps
- Tables: `ask_conversations`, `ask_messages`, `ask_query_logs`, `ask_feedback`
- Endpoint: `POST /ask` → `{ answer, data, actions, suggestions }`

---

## 9. Phase-wise delivery plan

Effort is given in **focused full-time weeks for one developer** (rough). If you work part-time alongside your job, multiply by about 3 to 4. Every phase ends with a deployable, demoable release, tagged as a base version.

### Phase 0: Foundation (about 2 to 3 weeks)
**Goal:** a working skeleton that every module will build on.
- Backend and frontend repos, linting, formatting, commit rules, CI
- Docker Compose for local development (Postgres, Redis, MinIO or S3, Mailhog)
- Env validation, config and module registry (`ENABLED_MODULES`)
- Prisma multi-file schema setup, migration workflow, seed scripts
- Auth with cookies and refresh rotation, password reset by email
- RBAC engine with permission decorators, data scopes
- Company and branch context middleware
- Audit log, outbox and event bus, global error format, request IDs, logging
- File service with signed URLs
- Template service (email and PDF), numbering service
- OpenAPI generation and frontend API client generation
- Frontend shell: layout, sidebar from module registry, login, session store, DataTable, FormField, PermissionGate, FileUploader, theming from tenant config
- Deployment template (Dockerfiles, compose, Caddy, GitHub Actions deploy workflow)

**Exit criteria:** log in, see a permission-filtered menu, create a role, upload and download a file via signed URL, see audit entries, and deploy to a test server with one command.

### Phase 1: Core administration and HRMS (about 6 to 8 weeks)
**Goal:** a complete HR system with an employee portal, reusing your existing HRMS work where possible.
- Company settings, departments, designations, holidays, working hours
- Employee master, documents, onboarding and offboarding checklists, org chart
- Attendance (punch, shifts, regularization), leave (policies, balances, approvals)
- Payroll: structures, components, statutory, payslips, bank advice
- Expense claims with approvals
- Workflow engine (approvals) and custom fields in use
- Employee portal (mobile-first PWA)
- HR dashboards and standard reports

**Exit criteria:** a pilot company can run attendance, leave and a monthly payroll end to end, and employees use the portal.

### Phase 2: CRM, quotations and invoicing (about 6 to 8 weeks)
**Goal:** sell and bill.
- Party master (customers, leads, contacts, accounts)
- Leads, deals and pipeline, activities and reminders, lead assignment rules
- Products (basic catalog), price lists, taxes
- Quotations with versions, approvals, PDF and email, acceptance
- Contracts (templates, upload, renewal alerts)
- Sales orders, delivery notes, GST invoices, credit notes, payments, receipts
- Customer statements and aging
- CRM and sales dashboards and reports

**Exit criteria:** a lead becomes a deal, a quotation, an order, an invoice and a recorded payment, with PDFs and emails sent from templates.

### Phase 3: Inventory and purchase (about 6 to 8 weeks)
**Goal:** control stock and procurement.
- Full product master (variants, UoM, categories, barcodes), warehouses and locations
- Stock ledger, transfers, adjustments, valuation, reorder alerts
- Vendors, purchase orders with approvals, GRN, vendor bills, debit notes
- Sales delivery deducts stock, purchase receipt adds stock
- Inventory and purchase reports

**Exit criteria:** purchase, receive, sell and ship items with correct stock quantities and valuation at every step.

### Phase 4: Accounting (about 6 to 8 weeks)
**Goal:** books that update automatically from every module.
- Chart of accounts, journals, ledger, trial balance, period locks
- Auto-postings from invoices, payments, bills, stock movements and payroll
- GST reports data, TDS tracking, P&L and balance sheet
- Basic bank accounts and manual reconciliation
- Accountant role and audit-friendly reports

**Exit criteria:** trial balance balances, every posted document has traceable ledger entries, and statements reconcile with module reports.

### Phase 5: Manufacturing (about 6 to 8 weeks)
**Goal:** produce what you sell.
- Multi-level BOM, versions and alternates
- Production orders: reserve and issue materials, record output, scrap
- Costing of finished goods from materials and labor
- Make-to-order from sales orders, simple planning suggestions
- Work centers and routings (basic), production reports

**Exit criteria:** a sales order triggers a production order that consumes raw materials and produces finished goods at a correct cost.

### Phase 6: Logistics and customer experience (about 4 to 6 weeks)
- Shipments, carriers, trips and vehicles, proof of delivery, returns
- Customer portal (quotes, invoices, documents, tickets) and support tickets with SLAs
- E-invoicing and e-way bill integration
- Email integration and campaigns (basic)

### Phase 7: Analytics, performance and advanced features (ongoing)
- Ask AI Stage 2 and 3 (LLM classifier, then LLM summaries), more intents per module
- Report builder, scheduled reports, executive dashboards
- Performance management and recruitment in HRMS
- Projects and timesheets
- Batch/serial tracking, quality checks, MRP
- Bank reconciliation automation, fixed assets, multi-currency
- Webhooks, API keys, SSO and MFA, multi-language

### Phase summary
| Phase | Scope | Rough full-time effort |
|---|---|---|
| 0 | Foundation | 2 to 3 weeks |
| 1 | Core admin + HRMS + employee portal | 6 to 8 weeks |
| 2 | CRM + quotations + sales + invoicing | 6 to 8 weeks |
| 3 | Inventory + purchase | 6 to 8 weeks |
| 4 | Accounting | 6 to 8 weeks |
| 5 | Manufacturing | 6 to 8 weeks |
| 6 | Logistics + customer portal + integrations | 4 to 6 weeks |
| 7 | Analytics and advanced | Ongoing |

**Sales tip:** begin selling after Phase 2 (HRMS + CRM + invoicing). That is already a useful product, and early clients fund and guide the rest.

---

## 10. Client customization and fork strategy

### 10.1 Model
Each client gets a private fork of the base repositories (`client-acme-backend`, `client-acme-frontend`). The base is the single source of truth for general improvements.

```
bizcore-base (backend + frontend)
   ├── client-acme-backend / client-acme-frontend
   ├── client-vanguard-backend / client-vanguard-frontend
   └── ...
```

### 10.2 Rules that keep forks mergeable
1. **Put client code in `custom/`** in both backend and frontend. Do not edit core files unless it is a base fix.
2. **Add extension points to the base** instead of editing core in the fork: overridable providers, module hooks, event listeners, slot components in the UI, config-driven navigation, theme tokens.
3. **Client migrations live in their own folder** (`prisma/migrations-custom/`) and never touch base migrations.
4. **Fix bugs in the base first**, tag a release, and merge it into every fork.
5. **Promote reusable features** from a fork into the base behind a feature flag once a second client wants them.
6. Each fork contains `BASE_VERSION` and a `CLIENT.md` describing what was customized.

### 10.3 Per-client configuration (no code change)
```
CLIENT_NAME, CLIENT_LOGO, PRIMARY_COLOR, DEFAULT_LOCALE, DEFAULT_CURRENCY, TIMEZONE
FEATURE_CODES=100,201,202,203,204,301,401,402,501,601,701,801
```
Plus database-level settings: custom fields, workflows, templates, roles, numbering formats.

### 10.4 Upgrade procedure per client
1. Tag a base release.
2. In the fork: `git fetch upstream`, then `git merge upstream/vX.Y.Z`.
3. Resolve conflicts, run tests, run migrations on staging with a copy of production data.
4. Deploy to staging, verify, deploy to production, update `BASE_VERSION`.
5. Keep every client within two minor versions of the latest base.

### 10.5 Contract and commercial points
- You own the base platform and grant the client a license. The client owns their data.
- Customization is billed as projects, and each fork carries a maintenance and hosting retainer that covers upgrades, backups and support.
- Agree what happens on exit: data export format and handover of the client-specific code.

---

## 11. Deployment, infrastructure and operations

### 11.1 Per-client stack (start)
```
Route53/DNS -> EC2 (Docker Compose)
   caddy (HTTPS) -> frontend (Next.js) + backend (NestJS API) + worker (BullMQ)
   postgres (container with volume, or RDS) + redis
S3 bucket (private, per client) | SES for email | CloudWatch + Sentry
```
- One EC2 instance, one S3 bucket and one database per client. Choose the AWS region closest to the client or required by their data rules.
- **Database choice:** start with Postgres in Docker with a daily backup to S3 for small clients. Move to RDS for clients who need managed backups, point-in-time recovery or high availability.
- Run the API and worker from the same image with different commands, so jobs do not slow requests.

### 11.2 CI/CD
- Backend and frontend each have their own GitHub Actions workflow: lint, type-check, unit tests, build image, push to a registry, deploy to the target server (SSH or SSM), run migrations, health check, automatic rollback if the health check fails.
- Environments: local, staging (shared, with demo data), production (per client).
- A deploy script takes a client name and version and handles any client uniformly.

### 11.3 Backups and recovery
- Nightly `pg_dump` to S3 (retention 14 to 30 days) plus weekly full backups kept longer
- S3 versioning on the document bucket
- A written and **tested** restore procedure, with restore drills each quarter
- Target RPO 24 hours and RTO 4 hours for standard clients, tighter for premium

### 11.4 Monitoring and operations
- Health endpoints (`/health/live`, `/health/ready`), uptime checks, alerts to email or Slack
- Structured logs with request IDs, error tracking in Sentry, slow query logging
- Admin job dashboard (queue depth, failures)
- Runbooks: deploy, rollback, restore, rotate secrets, add a client, offboard a client

### 11.5 Cost estimate per client (verify current AWS pricing)
Small clients typically run on a modest instance (about 2 vCPU and 4 GB RAM), 20 to 50 GB storage, and low S3 and SES usage. Budget roughly $25 to $60 per client per month including backups and monitoring, more for RDS. Price hosting retainers well above this to cover your support time.

---

## 12. Security and compliance

### 12.1 Application security
- httpOnly cookies, short-lived access tokens, refresh rotation with reuse detection, CSRF protection
- Password hashing with argon2, password policy, login throttling and lockout, optional MFA
- Authorization on every endpoint (permission + data scope + company), never only in the UI
- Input validation everywhere, output encoding, parameterized queries, file type and size limits, virus scan hook
- Rate limiting, security headers (Helmet, CSP), CORS limited to known origins
- Secrets only in environment or a secret manager, never in git. Dependency and image vulnerability scanning in CI
- Encrypt sensitive fields (bank details, tax IDs, salary) at the application level where appropriate
- Salary, payroll and personal documents have strict permissions and access logging

### 12.2 Infrastructure security
- Private S3 buckets with encryption, no public access, signed URLs with short expiry
- Database not exposed to the internet, firewall allowing only 80/443, SSH via SSM or IP allow-list
- Automatic OS and container security updates, regular patching schedule
- Separate AWS credentials and IAM roles per client with least privilege

### 12.3 Compliance
- **India:** GST invoicing rules, PF, ESI, professional tax, TDS and Form 16 requirements, India's Digital Personal Data Protection Act (consent, purpose limitation, data principal rights, breach notification). Confirm exact statutory rules with an accountant or legal advisor before release.
- **EU clients:** GDPR (data processing agreement, data residency in the EU, right to erasure and export).
- Provide data export and delete tools, a data retention policy per document type, and an audit trail.

---

## 13. Quality, testing and engineering process

### 13.1 Testing strategy
| Level | Scope | Tools |
|---|---|---|
| Unit | Services, state machines, calculators (payroll, tax, valuation) | Jest |
| Integration | Repositories, transactions, outbox, RBAC with a real test database | Jest + Testcontainers |
| E2E API | Critical flows: auth, quote to invoice, purchase to stock, payroll run | Supertest |
| Frontend | Components and hooks, key user journeys | Vitest/Jest + Testing Library, Playwright for E2E |
| Contract | OpenAPI spec versus frontend client | Generated client type checks in CI |

**High-risk calculations need golden tests** with known inputs and outputs: payroll and statutory deductions, tax and GST, stock valuation, ledger balances, currency conversion.

### 13.2 Engineering rules
- Pull requests with review (self-review checklist when working alone), CI must pass to merge
- Architecture decision records in `docs/adr/` for every major choice
- Database migrations are forward-only and reviewed, and every destructive change has a plan
- Seed and demo data scripts so any developer or demo can start in minutes
- Feature flags for incomplete work, no long-lived branches
- Definition of done for any feature: code, tests, permissions, audit logging, docs or API spec, empty/error/loading UI states, and demo data

### 13.3 Performance targets
- API p95 under 300 ms for standard reads, lists paginated and indexed
- Reports and exports run in background jobs when expected to exceed a few seconds
- Index every foreign key and every filter column that appears in a list screen, and review slow query logs monthly

---

## 14. First 30 days

**Week 1: set up**
- Create `bizcore-base` with `backend/`, `frontend/`, `deploy/`, `docs/`
- Scaffold NestJS (config, Prisma, Postgres, Redis) and Next.js (App Router, Tailwind, Zustand, TanStack Query)
- Docker Compose for local dependencies, CI skeleton, linting and commit rules
- Write ADRs for the decisions in section 2.4

**Week 2: identity and access**
- Auth with cookies, refresh rotation, password reset
- Company and branch context, roles and permissions, permission decorators
- Audit log and event outbox
- Frontend login, session store, app shell, permission-aware sidebar

**Week 3: platform services**
- File service with signed URLs, template service, numbering service, notifications (email)
- Custom fields and workflow engine (basic)
- DataTable, form pattern, file uploader components
- OpenAPI client generation and contract checks in CI

**Week 4: first vertical slice and deploy**
- Employee master end to end (API, UI, documents, audit, permissions, import)
- Deploy template to a test AWS server with HTTPS, backups and monitoring
- Demo data seed and first internal demo

**In parallel from today:** keep doing outreach and finding the first pilot client so real needs shape Phase 1 and Phase 2.

---

## 15. Risks and open decisions

### 15.1 Risks and mitigations
| Risk | Mitigation |
|---|---|
| Scope too large for one developer | Strict phases, sell after Phase 2, say no to custom requests that don't fit the base |
| Forks drift and become unmaintainable | `custom/` folders, extension points, merge every release, keep forks within two versions |
| Accounting or payroll errors damage trust | Golden tests, accountant review, pilot with a friendly client first |
| Statutory rules change (GST, PF, TDS) | Rules as data/config where possible, subscribe to updates, versioned rule sets |
| Support load grows with each client | Runbooks, monitoring, standard retainer terms, clear SLAs |
| Security incident on a client's data | Least privilege, encryption, backups tested, incident response plan |
| Pricing mismatch with the Indian SMB market | Validate price with 5 to 10 prospects before finalizing plans |
| Employer conflict (day job) | Check employment contract on side work and IP before taking clients |

### 15.2 Open decisions
1. First target vertical and first pilot client
2. Final product name and domain
3. Prisma versus Drizzle (default in this plan is Prisma)
4. Dedicated Postgres in Docker versus RDS for the default client package
5. India-only at launch or multi-country tax support
6. Whether to offer a shared multi-tenant tier later (the data model already supports it)
7. E-signature provider and WhatsApp provider for notifications
8. Pricing model: per-module, per-user, or flat package plus retainer
9. License model for feature codes: plain env (while self-hosting) or signed license token (when handing servers to clients)
10. LLM provider for Ask AI Stage 2+: self-hosted (Ollama) or external (OpenAI/Gemini) with opt-in consent
11. Biometric device integration vendor priority (ZKTeco, eSSL) for HRMS attendance
12. Payment gateway: Razorpay or PhonePe for payment links and UPI

---

## 16. Appendices

### 16.1 Permission naming
Format: `module.resource.action`, for example `crm.deals.read`, `crm.deals.create`, `hrms.payroll.run`, `accounting.journals.post`.
Standard actions: `read`, `create`, `update`, `delete`, `approve`, `export`, `import`, plus resource-specific actions.
Data scopes: `own`, `team`, `branch`, `company`, `all`.

### 16.2 Example environment variables (backend)
```
NODE_ENV=production
PORT=4000
APP_URL=https://app.client.com
API_URL=https://api.client.com
COOKIE_DOMAIN=.client.com
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
S3_BUCKET=...
S3_REGION=...
SES_FROM=no-reply@client.com
SENTRY_DSN=...
CLIENT_NAME="Client Name"
FEATURE_CODES=100,201,202,203,204,301,401,402,501,601,701,801
DEFAULT_CURRENCY=INR
DEFAULT_TIMEZONE=Asia/Kolkata
```

### 16.3 Example environment variables (frontend)
```
NEXT_PUBLIC_API_URL=https://api.client.com
NEXT_PUBLIC_APP_NAME="Client Name"
NEXT_PUBLIC_DEFAULT_LOCALE=en-IN
```

### 16.4 Standard document lifecycle (example: quotation)
```
DRAFT -> PENDING_APPROVAL -> APPROVED -> SENT -> ACCEPTED -> CONVERTED
                 |                          |
                 +-> REJECTED               +-> EXPIRED / DECLINED
```
Each transition is validated in the domain layer, logged in the audit trail, and may emit an event.

### 16.5 Glossary
- **BOM:** Bill of Materials, the components needed to make a product
- **GRN:** Goods Receipt Note, confirming received goods
- **MRP:** Material Requirements Planning
- **RBAC:** Role-Based Access Control
- **ADR:** Architecture Decision Record
- **RPO and RTO:** acceptable data loss and recovery time after an incident
- **Intent:** a named, pre-defined query action in the Ask AI engine (e.g. `sales.total_sales`)
- **Slot:** a parameter extracted from user text (e.g. date range, product name, branch)
- **Feature code:** unique numeric identifier for a licensed module or capability (e.g. `204` = Payroll)

---

## 17. Numeric feature codes (module gating)

### 17.1 Why numeric codes

- The env or license file doesn't expose feature names; it stays compact (`FEATURE_CODES=100,201,202,203,204`).
- Packages (Starter, Business, Enterprise) are simply arrays of numeric codes.
- Codes are permanent: if a feature is retired, its number is never reused.
- Never use raw numbers in application logic — reference typed constants (`FEATURE.PAYROLL`), so the code stays readable.

### 17.2 Code ranges

| Range | Domain |
|---|---|
| 1xx | Core platform |
| 2xx | HRMS |
| 3xx | CRM |
| 4xx | Sales and inventory |
| 5xx | Purchase |
| 6xx | Manufacturing |
| 7xx | Logistics |
| 8xx | Accounting and finance |
| 850+ | Projects and analytics |
| 9xx | Platform intelligence (Ask AI, integrations) |

### 17.3 Feature registry (TypeScript constant)

```ts
export const FEATURE = {
  CORE:          { code: 100, key: 'core',           requires: [] },

  HR_EMPLOYEE:   { code: 201, key: 'hr.employee',    requires: [100] },
  HR_ATTENDANCE: { code: 202, key: 'hr.attendance',  requires: [201] },
  HR_LEAVE:      { code: 203, key: 'hr.leave',       requires: [201] },
  HR_PAYROLL:    { code: 204, key: 'hr.payroll',     requires: [201, 202, 203] },
  HR_RECRUITMENT:{ code: 205, key: 'hr.recruitment', requires: [201] },
  HR_PERF:       { code: 206, key: 'hr.performance', requires: [201] },

  CRM_LEADS:     { code: 301, key: 'crm.leads',      requires: [100] },
  CRM_DEALS:     { code: 302, key: 'crm.deals',      requires: [301] },
  CRM_CONTRACTS: { code: 303, key: 'crm.contracts',  requires: [302] },

  SALES:         { code: 401, key: 'sales',           requires: [100] },
  INVENTORY:     { code: 402, key: 'inventory',       requires: [100] },

  PURCHASE:      { code: 501, key: 'purchase',        requires: [100] },

  MANUFACTURING: { code: 601, key: 'manufacturing',   requires: [402, 501] },

  LOGISTICS:     { code: 701, key: 'logistics',       requires: [401] },

  ACCOUNTING:    { code: 801, key: 'accounting',      requires: [100] },
  PROJECTS:      { code: 851, key: 'projects',        requires: [100] },
  ANALYTICS:     { code: 860, key: 'analytics',       requires: [100] },

  ASK_AI:        { code: 900, key: 'ask',             requires: [100] },
  WHATSAPP:      { code: 910, key: 'whatsapp',        requires: [100] },
  BIOMETRIC:     { code: 911, key: 'biometric',       requires: [202] },
  ESIGN:         { code: 912, key: 'esign',           requires: [100] },
} as const;
```

### 17.4 Env and license

```
# Plain env (use while you host all clients)
FEATURE_CODES=100,201,202,203,204,301,302,401,402,501,801,900

# Signed license token (use when clients run their own servers)
# Token contains: feature codes, expiry, user limit — signed with your private key
LICENSE_TOKEN=eyJ...
```

> [!IMPORTANT]
> **Env is configuration, not security.** Anyone with server access can edit the env file. While you self-host, plain env codes are fine. When a client runs their own server, switch to a signed license token (feature codes + expiry + user limit, signed with your private RSA/EC key, verified by the app with an embedded public key).

### 17.5 Gate in every layer

Apply `@RequireFeature(FEATURE.PAYROLL)` or its equivalent in all of:
- **API route guards** (NestJS guard, fails with 403)
- **Module and listener registration** (don't even register disabled module routes)
- **Job schedulers** (don't enqueue jobs for disabled modules)
- **Ask AI intent registry** (a disabled module's intents are never loaded)
- **Frontend route guards and menus** (hide, not just disable — but backend is authoritative)
- **Sidebar and navigation** (filtered by feature codes received from the session/meta API)

### 17.6 Effective features = licensed ∩ enabled

| Layer | Meaning |
|---|---|
| `FEATURE_CODES` env / license | What the client has bought (the ceiling). Set by you at deploy time. |
| Database `feature_settings` table | What the client's admin has switched on (they can turn off modules they don't use). |
| Effective features | `licensed ∩ enabled` — computed at startup and cached per session. |

The frontend gets the effective feature list from the session or meta API endpoint — **never** from `NEXT_PUBLIC_*` env vars, which are visible to everyone.

### 17.7 Dependency validation at startup

```ts
// On app bootstrap, validate every enabled code has its prerequisites
function validateFeatureDeps(enabledCodes: number[]) {
  for (const code of enabledCodes) {
    const feature = findByCode(code);
    for (const req of feature.requires) {
      if (!enabledCodes.includes(req)) {
        throw new Error(
          `Feature ${feature.key} (${code}) requires ${req} to be enabled.`
        );
      }
    }
  }
}
```
Fail fast at startup with a clear message rather than a runtime error mid-operation.

---

## 18. Ask AI — smart questions engine

### 18.1 Overview

A conversational query interface built into the app. Users type natural language questions and receive structured answers drawn from live business data, with no raw SQL exposed to the user and no AI required to start. It lives behind feature code **900**.

**Core rule: intents, not free-form SQL.** Map a sentence to a known, named intent, run a pre-written parameterized query through existing services, and phrase the result. This is safer, faster, permission-aware, and testable.

### 18.2 Pipeline

```
user message
   → normalize (trim, lowercase, strip punctuation)
   → split small talk ("hey what's up") from the question
   → intent match (rules/fuzzy first; LLM optional in Stage 2+)
   → slot extraction (date range, branch, customer, product, top N)
   → permission check (can this user ask this? is the module enabled?)
   → handler (a service/report method, read-only, parameterized)
   → format answer from a template + table / chart / link to the screen
   → log (question, intent matched, result status, thumbs up/down)
```

### 18.3 Intent registry

Each module registers its own intents. Disabling a module removes its intents automatically.

```ts
// Example intent definition
{
  id: 'sales.total_sales',
  module: FEATURE.SALES,                   // numeric code — intent disappears if module is off
  utterances: ['total sales', 'how much did we sell', 'sales this month', 'revenue'],
  slots: [{ name: 'period', type: 'dateRange', default: 'this_month' }],
  permission: 'sales.reports.read',
  handler: SalesReportService.totalSales,  // parameterized, never raw SQL from user text
  response: 'Here's your total sales {{period}}: {{amount}} across {{count}} invoices.',
  followUps: ['Show top customers', 'Compare with last month'],
}
```

Intents live in an `intents/` folder inside each module and are registered with the central engine on startup.

### 18.4 Example

**User:** "hey what's up, what's the total sales this month"

1. Greeting detected → reply opens with "Hey!"
2. Intent matched: `sales.total_sales`, slot `period = this_month` (parsed with `chrono-node`)
3. Permission check passes, handler runs for the user's company and data scope (read-only role)
4. **Answer:** "Hey! Here's your total sales this month: ₹12,40,000 across 86 invoices." + "View sales report" link + inline bar chart
5. Follow-up chips: "Show top customers", "Compare with last month"

### 18.5 Starter intents by module

| Module | Example intents |
|---|---|
| Sales | Total sales, top customers, top products, overdue invoices, receivable aging |
| CRM | Open deals by stage, leads added this week, deals closing this month |
| Inventory | Low stock items, stock of product X, stock value |
| Purchase | Pending POs, upcoming deliveries |
| HR | Who's on leave today, attendance today, my leave balance, my payslip, pending approvals |
| Payroll (restricted) | Last month's payroll total (manager/admin only) |
| Manufacturing | Pending production orders, material shortages |
| Accounting/Finance | Cash position, expenses this month |

### 18.6 Evolution stages

| Stage | What it uses | When to build |
|---|---|---|
| **1 — No AI** | Keyword and fuzzy matching, synonyms, date parsing (`chrono-node`), "did you mean" fallbacks, suggestion chips | Phase 2.5 (after sales data exists) |
| **2 — LLM classifier** | LLM returns JSON `{ intent, slots }`, validated with Zod against the registry. LLM never sees the database or writes queries. | After Stage 1 is stable |
| **3 — LLM summaries** | LLM explains results from the data you pass it ("sales are 12% up, mainly from customer X") | After Stage 2 |
| **4 — Text-to-SQL** | Power users, read-only views, restricted DB role, row-level security, behind a feature flag | Optional and late — do not ship early |

### 18.7 Safety rules

- Always enforce the requesting user's permissions, data scope and company. An employee asking "total payroll" must receive a 403.
- Dedicated **read-only database role** for the Ask AI engine. No dynamic SQL from user text ever.
- Treat user text and any retrieved data as untrusted (prompt injection risk).
- Do not send salary or personal data to an external LLM unless the client explicitly opts in. Offer a "no external AI" mode.
- Apply per-client token or usage caps at Stage 2+.
- Log every question, the intent matched, the handler run, the result status, and user feedback (thumbs up/down).

### 18.8 Backend structure

```
backend/src/
├── core/
│   └── ask/
│       ├── ask.module.ts
│       ├── ask.engine.ts          # pipeline orchestration
│       ├── ask.registry.ts        # intent registry (collected from all modules)
│       ├── slot-parser.ts         # date ranges, entities (chrono-node etc.)
│       ├── normalizer.ts          # text normalization, small talk detection
│       └── ask.controller.ts      # POST /ask → { answer, data, actions, suggestions }
└── modules/
    └── sales/
        └── intents/
            └── sales.intents.ts   # registers intents with the engine
```

### 18.9 Database tables

| Table | Purpose |
|---|---|
| `ask_conversations` | One row per conversation session |
| `ask_messages` | User messages and AI responses |
| `ask_query_logs` | Intent matched, handler called, duration, result status |
| `ask_feedback` | Thumbs up/down and free-text corrections per message |

### 18.10 Frontend

- **Keyboard shortcut:** Ctrl+K opens the Ask AI panel from anywhere in the app
- **Suggested questions:** contextual chips based on the current module and user role
- **Result cards:** formatted answer, inline chart or table, action links (e.g. "View full report"), follow-up suggestion chips
- **Chat history:** per-session, cleared on logout

> [!NOTE]
> Build Ask AI Stage 1 after Phase 2 (when sales data exists). Add intents incrementally as each module lands. The pipeline and registry should be in place early so modules can register intents from day one.

---

## 19. Indian market integrations and product gaps

### 19.1 Integrations critical for Indian SMB adoption

| Integration | Why it matters | Phase |
|---|---|---|
| **Biometric / attendance device** (ZKTeco, eSSL, similar) | Most Indian SMBs use hardware punch machines; without this, HR attendance is a manual re-entry | Phase 1 |
| **Tally export** | Accountants expect Tally-compatible data; this often decides whether a client switches | Phase 4 |
| **WhatsApp notifications** | Invoice delivery, payslip, PO confirmations, reminders — higher open rate than email in India | Phase 2 |
| **Payment gateway** (Razorpay / PhonePe) | Payment links on invoices and UPI QR, inline payment status | Phase 2 |
| **E-invoicing (IRN) and e-way bill** | Mandatory for GST-registered businesses above the threshold | Phase 3–4 |
| **E-signature** (Leegality, Digio, or similar) | Offer letters, contracts, NDAs — reduces paperwork | Phase 3 |
| **Data migration tools** | Import from Excel, Tally, Zoho (customers, products, opening balances, employees) | Phase 0–1 (import framework), per-module later |

> [!IMPORTANT]
> **Biometric integration and Tally export** are frequently the two make-or-break items in an Indian SMB evaluation. Plan them in Phase 1 and Phase 4 respectively, not as afterthoughts.

### 19.2 Control panel (your operations dashboard)

A private admin panel for managing all your clients. Build it after your third client.

| Feature | Purpose |
|---|---|
| Client list | Name, base version, deployed server URL, enabled feature codes, license expiry |
| Health and status | Backup status, last deploy, uptime, error rate per client |
| Feature management | Enable or disable feature codes per client without SSH |
| License and renewals | Expiry dates, user count, storage usage, renewal alerts |
| Audit | Who made changes to client config and when |

### 19.3 Licensing and plan limits

- **User limit:** enforce at login and user creation. Clear error when the limit is reached.
- **Storage limit:** track S3 usage per client. Warn at 80%, hard-limit at 100%.
- **License expiry:** grace period (7 days read-only), then block logins. Notify the client and yourself 30 days before.
- **Packages as feature-code bundles:**

| Package | Example feature codes |
|---|---|
| Starter | 100, 201, 202, 203, 204 (Core + HRMS) |
| Business | + 301, 302, 401, 402, 501, 801 (CRM + Sales + Inventory + Purchase + Accounting) |
| Enterprise | + 601, 701, 851, 860, 900 (Manufacturing + Logistics + Projects + Analytics + Ask AI) |

### 19.4 Support tools

| Tool | Detail |
|---|---|
| "Login as user" | Consent-based impersonation for support; full audit trail; time-limited; requires explicit client admin grant |
| In-app help | Contextual help text, tooltip docs, keyboard shortcut reference |
| Release notes | In-app changelog shown after a deploy, per module |
| Feedback button | One-click feedback from any screen, tagged with current route and user |
| Demo environment | Per-vertical sample data, guided onboarding wizard per client |

### 19.5 Mobile and offline

| Item | Recommendation |
|---|---|
| **PWA** | Build first. Covers punch-in/out, leave requests, approvals, field sales, delivery confirmation. Installable on Android and iOS from the browser. |
| **Offline support** | Service worker with background sync for punch-in and delivery confirmation (warehouse and field sales). |
| **Native app** | Consider only after PWA is in use and you have clear offline or native-API needs (camera, NFC, BLE). |

### 19.6 Product gaps to close over time

| Gap | Notes |
|---|---|
| Visual document designer | Drag-and-drop layout editor for invoice, payslip, quotation templates (font, logo, table columns, colors) |
| Multi-company consolidation | Consolidated P&L and balance sheet across a group of companies; inter-company transactions |
| Usage analytics | Privacy-aware analytics (self-hosted Plausible or similar) to learn which features clients actually use |
| User manuals and training | Per-module docs, training videos linked from the help panel, searchable knowledge base |
| API documentation | Public OpenAPI docs for clients who want to integrate |
| Contract templates | Client license agreement, SLA, data processing agreement (DPA), support terms — standardize these early |

### 19.7 Legal and commercial documents to prepare

Before onboarding a paying client, have these ready:
- **Software license agreement** (you own the base; client licenses it)
- **Service level agreement (SLA)** with uptime, response time and support hours
- **Data processing agreement (DPA)** (required under DPDPA 2023 for Indian clients)
- **Privacy policy** and **terms of service** (for the product and any external AI features)
- **Exit terms:** data export format, handover of client-specific code, deletion timeline


---

## 20. Communication integrations

### 20.1 Model: built-in defaults + custom on-demand

The platform ships with **three built-in channel options** that any client can self-configure in Settings. Beyond these, you offer **custom integrations as a paid on-demand service** (billed as a project). This keeps the base product lean while giving larger or enterprise clients any connector they need.

```
Communication Layer
├── Mail adapter (one active per company)
│   ├── AWS SES / SMTP          ← platform default, zero config from client
│   ├── Microsoft Outlook       ← client connects their Microsoft 365 mailbox via Graph API
│   └── Gmail                   ← client connects their Google Workspace mailbox via OAuth
├── Messaging adapter (optional, any combination)
│   └── WhatsApp Business API   ← client connects their WABA account (optional add-on)
└── Custom integrations         ← on-demand, billed separately (Zoho Mail, SendGrid, etc.)
```

> [!NOTE]
> Abstract both adapters behind `MailService` and `MessagingService` interfaces. Swapping or adding a channel is a new adapter class — no changes to business logic or templates.

### 20.2 Microsoft Outlook (Microsoft Graph API)

Allows the client's staff to send emails **from their own Outlook/Exchange mailbox** directly inside the platform (invoices, quotations, offer letters, notifications).

**How it works:**
1. The client's Microsoft 365 admin grants the platform an **Azure AD app registration** with delegated or app-only permissions (`Mail.Send`, `Mail.ReadWrite` if read is needed).
2. The client pastes the **Tenant ID, Client ID, and Client Secret** (or certificate) in the platform's Settings → Communication → Outlook panel.
3. The platform stores credentials encrypted at rest and exchanges them for an access token via the **OAuth 2.0 Client Credentials flow** (app-only, no per-user login required for outbound mail).
4. Emails are sent via `POST https://graph.microsoft.com/v1.0/users/{from}/sendMail`.
5. Sent items appear in the configured mailbox's Sent folder automatically (Graph API behavior).

**What the client gets:**
- Emails arrive from their own domain (`invoice@acme.com`), not a platform relay domain.
- Delivery reputation stays on their domain.
- Replies land in their Outlook inbox, not a black hole.
- Optional: read replies and log them on the relevant record (CRM deal, invoice thread).

**Env / settings stored (encrypted):**
```
MAIL_PROVIDER=outlook
OUTLOOK_TENANT_ID=...
OUTLOOK_CLIENT_ID=...
OUTLOOK_CLIENT_SECRET=...        # or certificate thumbprint
OUTLOOK_FROM_ADDRESS=noreply@acme.com
```

**Feature code:** 910 (or sub-flag under 910 — `OUTLOOK_MAIL`).

### 20.3 Gmail (Google Workspace via OAuth 2.0)

Allows the client to send platform emails from their **Google Workspace mailbox**.

**How it works:**
1. The client's Google Workspace admin creates a **Google Cloud project**, enables the Gmail API, and sets up **Domain-Wide Delegation** (service account with `https://www.googleapis.com/auth/gmail.send` scope).
2. Or, for simpler setups: the client authorizes the platform via a standard **OAuth 2.0 consent screen** (delegated, per user), and the platform stores their refresh token.
3. The platform uses the **Gmail API** (`POST /gmail/v1/users/{userId}/messages/send`) to send on behalf of the connected mailbox.

**Env / settings stored (encrypted):**
```
MAIL_PROVIDER=gmail
GMAIL_SERVICE_ACCOUNT_JSON=...   # JSON key file contents, encrypted
GMAIL_DELEGATED_USER=noreply@acme.com
# OR for OAuth delegated:
GMAIL_CLIENT_ID=...
GMAIL_CLIENT_SECRET=...
GMAIL_REFRESH_TOKEN=...
GMAIL_FROM_ADDRESS=noreply@acme.com
```

**Feature code:** sub-flag under 910 — `GMAIL_MAIL`.

### 20.4 WhatsApp Business API (optional add-on)

Enables sending transactional WhatsApp messages: invoice notifications, payment reminders, payslip delivery, attendance alerts, PO confirmations.

**How it works:**
1. The client registers a **WhatsApp Business Account (WABA)** with Meta and gets a **Phone Number ID** and a **permanent access token** (via Meta Business Suite or a BSP like Interakt, AiSensy, Gupshup).
2. The client configures these in Settings → Communication → WhatsApp.
3. The platform sends messages via the **WhatsApp Cloud API**: `POST https://graph.facebook.com/v18.0/{phone-number-id}/messages`.
4. Only approved **message templates** are used for outbound (required by Meta for business-initiated messages). Templates are pre-registered in the Meta Business Manager.

**Template examples:**
```
invoice_sent:   "Hi {{1}}, your invoice {{2}} for ₹{{3}} is ready. View: {{4}}"
payment_remind: "Hi {{1}}, invoice {{2}} (₹{{3}}) is due on {{4}}. Pay: {{5}}"
payslip_ready:  "Hi {{1}}, your payslip for {{2}} is available. View: {{3}}"
leave_approved: "Hi {{1}}, your {{2}} leave from {{3}} to {{4}} is approved."
```

**What it is NOT:** a two-way chat or support inbox (that is a separate CRM tickets feature). This is outbound transactional messaging only in v1.

**Env / settings stored (encrypted):**
```
WHATSAPP_ENABLED=true
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_ACCESS_TOKEN=...
WHATSAPP_VERIFY_TOKEN=...        # for the webhook (optional inbound status updates)
```

**Feature code:** 910 (WhatsApp) — already in the registry. Enable independently of mail channel.

### 20.5 Platform default: AWS SES / SMTP

No client configuration needed. The platform sends from a verified SES domain or a client-specific SES identity if they want their own domain.

```
MAIL_PROVIDER=ses               # default when nothing else is configured
SES_REGION=ap-south-1
SES_FROM=noreply@bizcore.app    # or client domain after SES domain verification
```

Clients on SES can optionally provide their own SES credentials (separate AWS account) or configure a custom SMTP relay.

### 20.6 Channel adapter interface

```ts
// core/notifications/channels/mail.adapter.ts
interface MailAdapter {
  send(options: {
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
    attachments?: Attachment[];
    replyTo?: string;
    companyId: string;
  }): Promise<{ messageId: string }>;
}

// Implementations: SesMailAdapter | OutlookMailAdapter | GmailMailAdapter
// Registered in MailModule based on MAIL_PROVIDER env / company settings

interface MessagingAdapter {
  sendTemplate(options: {
    to: string;           // phone number in E.164 format
    templateName: string;
    params: string[];
    companyId: string;
  }): Promise<{ messageId: string }>;
}
// Implementations: WhatsAppCloudAdapter | (custom BSP adapter)
```

### 20.7 Settings UI

**Settings → Communication** panel (admin only):

| Section | Fields |
|---|---|
| Email channel | Dropdown: Platform default (SES) / Outlook / Gmail / Custom SMTP. Credential fields shown per selection. Test button sends a test email. |
| WhatsApp | Toggle + Phone Number ID + Access Token + Verify Token. Template list with sync button. Test button sends a WhatsApp to a chosen number. |
| Sender identity | From name, from address, reply-to address, email footer (branding, unsubscribe for marketing) |
| Delivery preferences | Per notification type: email only / WhatsApp only / both / none. User can override for self. |

### 20.8 Custom on-demand integrations

For clients with specific needs not covered by the defaults:

| Type | Examples |
|---|---|
| Mail providers | Zoho Mail, SendGrid, Mailgun, Amazon WorkMail, custom Exchange On-Premises (EWS) |
| Messaging | SMS (Exotel, MSG91, Twilio), Telegram, Slack, Microsoft Teams |
| CRM sync | Salesforce, HubSpot, Zoho CRM |
| Accounting sync | SAP, Oracle NetSuite, QuickBooks |
| HR / payroll | HRMS bridge adapters for legacy systems |
| ERP data import | Custom connectors for client-specific data formats |

**Commercial model:** custom integrations are scoped, estimated, and billed as a fixed-price or time-and-materials project, delivered into the client's fork in `custom/integrations/`. They are never assumed to be in the base unless a second client requests the same thing, at which point they are promoted to the base behind a feature flag.

> [!TIP]
> Keep a private **integration catalog** documenting what you've built for each client. When a second client requests the same adapter, you can re-use it in hours instead of days.
