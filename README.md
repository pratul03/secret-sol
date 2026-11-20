# secret-sol

BizCore Enterprise Platform — Modern, full-stack multi-tenant ERP, CRM, and HRMS flagship system.

---

## 🚀 Overview

**BizCore (secret-sol)** is an enterprise-grade resource planning and business management platform designed for speed, modularity, and scalability.

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui, TanStack Query v5, TanStack Table v8, Zustand
- **Backend**: NestJS 10, Prisma 7, PostgreSQL, Redis, BullMQ
- **Validation**: `zgod-schema` (zero-dependency schema validator)
- **Object Storage**: AWS S3 with presigned uploads/downloads
- **Email**: Gmail SMTP / AWS SES
- **Architecture**: Modular monolith with feature gating, clean separation of concerns, and strict ≤1000 lines-per-file budget

---

## 📦 Monorepo Structure

```
├── backend/                  # NestJS backend API (Port 4000)
│   ├── src/
│   │   ├── core/             # Auth, RBAC, Database (Prisma), Events, Storage
│   │   ├── modules/          # HRMS, CRM, Sales, Inventory, Purchase,
│   │   │                     # Manufacturing, Logistics, Accounting, Projects, Analytics
│   │   └── main.ts
│   └── prisma/schema.prisma  # Multi-tenant enterprise schema
│
├── frontend/                 # Next.js 16 App Router (Port 3000)
│   ├── src/
│   │   ├── app/              # (auth)/login, (dashboard)/dashboard
│   │   ├── components/
│   │   │   ├── layout/       # Sidebar, Navbar, PageShell, Providers
│   │   │   ├── custom/       # DynamicModularTable, DynamicModularForm,
│   │   │   │                 # CustomDateCalendar, CustomDropdown, CustomTimePicker,
│   │   │   │                 # DynamicList, StatusBadge, CurrencyInput, ConfirmDialog,
│   │   │   │                 # CommandPalette, NotificationBell, FileUploadField
│   │   │   └── ui/           # shadcn primitives
│   │   ├── queries/          # TanStack Query API hooks
│   │   ├── stores/           # Zustand auth, ui, feature & notification stores
│   │   └── types/            # TypeScript domain types
│   └── components.json
│
├── package.json              # Monorepo workspace configuration
├── pnpm-workspace.yaml
└── plan.md                   # Enterprise architecture master plan
```

---

## 🛠 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 15+
- Redis (optional)

### Setup & Installation

```bash
# Clone the repository
git clone https://github.com/pratul03/secret-sol.git
cd secret-sol

# Install dependencies across all packages
pnpm install

# Setup backend environment
cp backend/.env.example backend/.env

# Generate Prisma Client & Run Migrations
pnpm --filter bizcore-backend prisma generate
pnpm --filter bizcore-backend prisma db push

# Build all applications
pnpm build

# Run Development Servers
pnpm dev:backend   # Runs on http://localhost:4000
pnpm dev:frontend  # Runs on http://localhost:3000
```

---

## 🛡 Features & Enterprise Modules

- **Core System (Code 100)**: Multi-tenant organization isolation, branch management, granular RBAC (Roles & Permissions)
- **HRMS (Codes 201–204)**: Employee directory, attendance punches & biometric integration, leave workflows, salary structures & payroll disbursement
- **CRM (Codes 301–303)**: Leads lifecycle, deals pipeline stages, client contracts
- **Sales & Billing (Code 401)**: Quotations, sales orders, GST-compliant e-invoices, credit notes, payments
- **Inventory (Code 402)**: Multi-warehouse stock tracking, stock valuation (FIFO/Weighted Average), batch & expiry management
- **Procurement (Code 501)**: Vendor management, purchase orders, goods receipt notes (GRN), vendor bills
- **Manufacturing (Code 601)**: Multi-level BOMs, work centers, production orders
- **Logistics (Code 701)**: Shipment dispatch tracking, carrier integration, delivery receipts
- **Financial Accounting (Code 801)**: Automated double-entry journals, trial balance, P&L, balance sheet, GSTR-1/3B tax reports
- **Projects (Code 851)**: Projects, tasks, milestones, billable timesheets
- **Executive Analytics (Code 860)**: Cross-module KPI dashboard and reporting
- **Ask AI Assistant (Code 900)**: Enterprise intelligence engine for natural language queries and workflows

---

## 🔐 Default Admin Seed

- **URL**: `http://localhost:3000/login`
- **Company Slug**: `acme-corp`
- **Email**: `admin@bizcore.io`
- **Password**: `Password@123`

---

## 📄 License

Proprietary enterprise software. All rights reserved.
