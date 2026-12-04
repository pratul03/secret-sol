# BizCore (`one-erp`) — Application Master Document

> **Single source of truth** covering the platform vision, ultimate goal, verified tech stack, architecture, end-to-end workflows, module & feature catalog, phase-wise delivery status, and remaining work.

---

## 1. Ultimate Goal & Vision

**BizCore** is a unified, modular **ERP + CRM + HRMS + Projects + Analytics** platform built for small and medium businesses (10–200 employees), with first-class support for Indian statutory compliance (**GST, PF, ESI, Professional Tax, TDS**).

### Ultimate Goal
Replace fragmented, expensive SaaS bundles (separate HR, CRM, inventory, accounting, and project tools) with **one integrated, single-data-model system** that:
1. **Shares one master data backbone** — a customer, vendor, employee, product, or ledger account exists once and flows seamlessly across modules.
2. **Gates modules by numeric feature codes** — each client enables only the modules they license and use (`licensed ∩ enabled`), enforced across API guards, job schedulers, Ask AI intents, and frontend navigation.
3. **Supports clean client customization** — configuration before code (custom fields, templates, numbering, RBAC) plus upgrade-safe per-client deployments.
4. **Delivers end-to-end automation** — CRM deals convert to quotations, sales orders, deliveries, GST invoices, stock movements, and accounting journals in ACID transactions; HRMS attendance/leave feeds monthly payroll, payslips, and accounting postings.

---

## 2. Verified Tech Stack

Workspace is managed as a **pnpm workspace** (`bizcore-workspace`) with `backend/` (`bizcore-backend`) and `frontend/` (`bizcore-frontend`).

### Backend (`backend/`)
| Layer | Technology / Package | Version / Notes |
|---|---|---|
| Framework | **NestJS** (`@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`) | `^10.3.0`, TypeScript `^5.3.3` (modular monolith) |
| Database & ORM | **PostgreSQL** (`pg` `^8.23.1`) + **Prisma** (`prisma`, `@prisma/client`, `@prisma/adapter-pg`) | `7.10.1`, multi-file schema (`backend/prisma/schema/*.prisma`) |
| Cache & Queues | **Redis** (`ioredis` `^5.3.2`) + **BullMQ** (`bullmq` `^5.4.2`, `@nestjs/bull`) | Background jobs & scheduled tasks |
| Auth & Security | **Passport** (`passport-jwt`, `passport-local`), `bcryptjs`, `helmet`, `csurf`, `cookie-parser`, `@nestjs/throttler` | httpOnly cookie + Bearer JWT, 120 req/min rate limit |
| Validation & Money | `class-validator`, `class-transformer`, `zgod-schema`, `decimal.js` (`^10.4.3`), `uuidv7` (`^1.0.1`) | Exact decimal math, UUID v7 primary keys |
| Object Storage | **AWS S3** (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) | Signed upload/download URLs |
| Email | **AWS SES** (`@aws-sdk/client-ses`) & **Nodemailer** (`^10.6.0`) | Templated transactional emails |
| NLP / Dates / Logging | `chrono-node` (`^2.7.6`), `date-fns`, `date-fns-tz`, `pino`, `pino-http`, `@nestjs/swagger`, `@nestjs/terminus` | Ask AI date parsing, structured logs, OpenAPI, health checks |
| Testing | Jest (`^29.7.0`), `ts-jest`, `supertest` | Configured in `backend/package.json` |

### Frontend (`frontend/`)
| Layer | Technology / Package | Version / Notes |
|---|---|---|
| Framework | **Next.js** (App Router) + **React** + **TypeScript** | `next` `16.4.6`, `react` `19.3.0`, `typescript` `^5` |
| Styling & UI | **Tailwind CSS** (`4.3.3`), **Radix UI** primitives (`@radix-ui/*`), `lucide-react`, `@tabler/icons-react`, `motion`, `vaul`, `sonner`, `cmdk` | Component library in `frontend/src/components/` |
| Server State & HTTP | **TanStack Query** (`@tanstack/react-query` `^5.108.1`) + **Axios** (`^1.21.1`) | Domain query hooks in `frontend/src/queries/*.queries.ts` |
| Client State | **Zustand** (`^5.1.0`) | Session, tenant/UI state in `frontend/src/stores/` |
| Forms & Tables | **React Hook Form** (`^7.92.0`), `@hookform/resolvers`, `zgod-schema`, **TanStack Table** (`^8.21.3`), `react-day-picker` | Schema-validated forms & data grids |

---

## 3. Architecture & Request Workflow Overview

### Backend Modular Monolith (`backend/src/app.module.ts`)
1. **Global Interceptor:** `LoggingInterceptor` — structured HTTP request/response logging via Pino.
2. **Global Guard Chain (executed in order on every request):**
   - `JwtAuthGuard` — authenticates JWT from `httpOnly` cookie or `Authorization: Bearer` header.
   - `FeatureGuard` — enforces numeric feature code licensing per module/route.
   - `PermissionGuard` — enforces fine-grained RBAC permissions & data scopes.
   - `ThrottlerGuard` — rate limiting (default 120 req/min).
3. **Core Platform (`backend/src/core/`):**
   - `auth`, `rbac`, `company`, `prisma`, `audit`, `events`, `jobs`, `storage`, `numbering`, `pdf`, `email`, `ask`, `health`, `logger`, `plugins/redis`, `common`.
4. **Business Modules (`backend/src/modules/`):**
   - `hrms/` — `employees`, `shifts`, `attendance`, `leave`, `expenses`, `payroll`, `onboarding`, `offboarding`, `performance`, `recruitment`
   - `crm/` — `leads`, `contacts`, `deals`, `activities`, `contracts`
   - `erp/` — `parties`, `sales`, `inventory`, `purchase`, `accounting`, `manufacturing`, `logistics`
   - `projects/` — projects, tasks, milestones, timesheets
   - `analytics/` — dashboards & module metrics

### Core End-to-End Business Workflows
1. **Lead-to-Cash (CRM → Sales → Inventory → Accounting):**
   - Capture **Lead** → qualify & convert to **Party (Customer)** + **Contact** + **Deal** → create versioned **Quotation** → convert to **Sales Order** → issue **Delivery Note** (deducts inventory stock ledger) → generate GST **Invoice** / **Credit Note** → record **Payment/Receipt** → auto-post **Accounting Journal** entries.
2. **Procure-to-Pay (Purchase → Inventory → Accounting):**
   - Maintain **Party (Vendor)** → create **Purchase Order** (with approval) → record **Goods Receipt Note (GRN)** (updates warehouse stock ledger & valuation) → record **Vendor Bill** / **Debit Note** → post **Accounts Payable** journal entries.
3. **Plan-to-Produce (Sales/Inventory → Manufacturing → Accounting):**
   - Define multi-level **Bill of Materials (BOM)** → create **Production Order** → reserve & issue raw materials from inventory → record finished goods output & scrap → update finished goods stock & production cost.
4. **Hire-to-Retire (Recruitment → Onboarding → Attendance/Leave → Payroll → Offboarding):**
   - Publish **Job Requisition** & public `/careers` listing → screen **Job Applications** & **Interview Scorecards** → move to **Onboarding** (documents & offer) → convert to **Employee** → track **Shifts**, **Attendance** & **Regularization**, **Leave**, and **Expense Claims** → run monthly **Payroll** (statutory PF/ESI/PT/TDS, **Payslips**) → handle **Offboarding** & **Alumni Profile**.
5. **Ask AI (Feature Code 900):**
   - User query → `normalizer.ts` → small-talk split → intent match (`ask.intents.ts`, `ask.registry.ts`) → `slot-parser.ts` (dates via `chrono-node`) → RBAC & feature-code check → parameterized read-only handler → formatted answer + suggested follow-ups + query log.

---

## 4. Complete Module & Feature Catalog

### Core Platform
- Multi-tenant **Companies**, branches, fiscal context, settings
- **Users**, **Roles**, **Permission Matrix**, data scopes, RBAC UI (`/rbac`)
- **Audit Logs** & domain **Events** bus
- **Numbering Service** (`DocumentSequence` per company/year)
- **File Storage** (S3 signed URLs), **Email Service** (SES/Nodemailer), **PDF Service**, **BullMQ Jobs & Scheduler**
- **Ask AI** Stage 1 intent engine (`POST /ask`, `/ask` UI)

### HRMS
- **Employees & Org:** Departments, designations, teams, employee profiles, documents, org hierarchy
- **Onboarding & Offboarding:** Candidate checklist, document verification, offer tracking, exit workflow, alumni directory
- **Attendance & Shifts:** Work shifts, holiday calendars, punch in/out, attendance records, regularization requests
- **Leave:** Leave types, balances, leave requests & approvals
- **Expenses:** Expense categories, claims with receipts & approval workflow
- **Payroll:** Salary structures, employee salary assignments, payroll runs, payslips, global statutory config
- **Performance:** Performance cycles, reviews, probation reviews
- **Recruitment:** Job requisitions, magic links, applications, interview scorecards, public **Careers Portal** (`/careers`, `/careers/[id]`)

### CRM
- **Leads:** Capture, assignment, scoring, conversion
- **Contacts & Accounts:** Shared `Party` master + contacts
- **Deals & Pipeline:** Stages, forecasts
- **Activities & Contracts:** Calls/meetings/tasks/notes, contract tracking

### ERP
- **Parties:** Shared customer/vendor master
- **Sales & Invoicing:** Quotations, sales orders, delivery notes, GST invoices, credit notes, payments
- **Inventory & Warehouse:** Products, categories, UoM, warehouses, stock ledger, transfers, adjustments
- **Purchase & Vendors:** Purchase orders, GRNs, vendor bills
- **Manufacturing:** Multi-level BOMs, production orders, material issue, finished goods & scrap
- **Logistics:** Shipments & delivery tracking
- **Accounting & Finance:** Chart of accounts, journals, general ledger, trial balance, financial reports (P&L, Balance Sheet)

### Projects & Analytics
- **Projects:** Projects, tasks, milestones, timesheets, billable hours
- **Analytics:** Role-based overview & cross-module metrics

---

## 5. Phase-Wise Delivery Plan & Current Status

| Phase | Scope | Status | Notes |
|---|---|---|---|
| **Phase 0: Foundation** | Repo setup, Prisma multi-file schema & migrations, seed script, Auth (JWT/cookies), RBAC, Audit, Events, Jobs, Storage, Numbering, PDF, Email, Frontend shell | **Mostly Done** | Missing Docker Compose, CI/CD workflows, `.env.example` |
| **Phase 1: Core Admin & HRMS** | Company settings, Departments/Designations, Employees, Onboarding/Offboarding, Shifts/Attendance/Regularization, Leave, Expenses, Payroll & Payslips | **Implemented** | Dedicated mobile-first Employee Self-Service PWA portal still to be separated/verified |
| **Phase 2: CRM & Sales** | Leads, Contacts, Deals, Activities, Contracts, Parties, Quotations, Sales Orders, Delivery Notes, GST Invoices, Credit Notes | **Implemented** | End-to-end automated tests needed |
| **Phase 3: Inventory & Purchase** | Products, Warehouses, Stock Ledger, Purchase Orders, GRNs, Vendor Bills | **Implemented** | Batch/serial tracking & cycle counting are `[Later]` |
| **Phase 4: Accounting** | Chart of Accounts, Journals, Ledger, Trial Balance, Financial Reports | **Implemented (MVP)** | Bank reconciliation, fixed assets, multi-currency revaluation are `[Later]` |
| **Phase 5: Manufacturing** | BOMs, Production Orders, Material Issue, Output/Scrap | **Implemented (MVP)** | Work centers/routings, MRP, quality checks are `[Later]` |
| **Phase 6: Logistics & CX** | Shipments & tracking | **Partial** | Trips/vehicles/POD, Customer Portal, Support Tickets/SLAs, E-invoicing (IRN) & E-way bill remaining |
| **Phase 7: Projects, Analytics, Ask AI & Advanced** | Projects/Tasks/Timesheets, Analytics Overview, HRMS Performance & Recruitment + Careers Portal, Ask AI Stage 1 | **In Progress** | Ask AI Stages 2–4 (LLM classifier/summaries/text-to-SQL), custom report builder, MFA/SSO, webhooks/API keys remaining |

---

## 6. Remaining Work & Next Priorities

1. **Automated Testing & E2E Verification (High Priority)**
   - Add unit tests (`*.spec.ts`) for core services (Auth, RBAC, Payroll, Accounting, Inventory, Sales) and E2E tests in `backend/test/` + frontend component/flow tests.
2. **DevOps, Docker & CI/CD (High Priority)**
   - Create `Dockerfile` for `backend/` and `frontend/`, `docker-compose.yml` (Postgres, Redis, MinIO, Mailhog, Caddy), `.env.example` templates, and `.github/workflows/` CI/CD pipelines.
3. **Phase 6 & Compliance Integrations**
   - Customer Portal & Support Tickets/SLAs
   - Indian E-invoicing (IRN) & E-way bill integration, Form 16 / statutory challans
   - Advanced Logistics (trips, vehicles, drivers, proof of delivery, RMA)
4. **Phase 7 Advanced Capabilities**
   - Dedicated Employee Self-Service PWA
   - Bank statement import & reconciliation, fixed assets, multi-currency revaluation
   - MRP, work centers/routings, batch/serial tracking, quality checks
   - Ask AI Stages 2–4 (LLM intent classification & summarization)
   - Custom report builder, scheduled email reports, MFA/SSO, API keys & webhooks, multi-language/RTL

---

## 7. Local Development Quick Reference

- **Generate Prisma Client:** `pnpm --filter bizcore-backend prisma:generate`
- **Run Migrations:** `pnpm --filter bizcore-backend prisma:migrate:dev`
- **Seed Database:** `pnpm --filter bizcore-backend prisma:seed`
- **Default Seeded Login:** Company Slug `acme-corp` | Email `admin@bizcore.io` | Password `Password@123`
- **Run Backend:** `pnpm dev:backend`
- **Run Frontend:** `pnpm dev:frontend`
- **Build All:** `pnpm build`
