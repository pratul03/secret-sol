# solERP | Enterprise application master plan

**Planning edition 1.1 · 26 December 2026**  
**Scope** — ERP, HRMS, CRM, field service, projects, analytics and the connected Engineer app.  
**Baseline** — `applicationmaster.md` for BizCore (`one-erp`). Delivery status below comes from that document. Code, migrations, deployments and test results have yet to be inspected. All new designs, release gates and targets are proposals.

## 1. Product direction

A service manager should be able to open a customer’s asset and answer five questions in one place. What did we sell? What is covered? Who is qualified and available? What happened on site? What do we owe the engineer and what can we charge the customer? Each answer comes from the team that owns the underlying record, with financial and employee details restricted by role.

Keep the original 10–200 employee business as the first pilot profile. Design for multiple branches, legal entities, warehouses, service territories and approval levels from the beginning. Grow into larger deployments through measured workload tests. Preserve product sales, manufacturing and office-only HR use cases for customers who never enable field service.

**First release outcome** — A dispatcher assigns a qualified engineer to a customer asset. The engineer downloads the visit, works without coverage, records evidence, time and parts, then reconnects. A supervisor reviews the result. Inventory reflects actual usage once, HR receives reviewable hours and finance receives a priced draft or a documented no-charge outcome. A second sync changes none of those totals.

### Decisions that shape the product

- Use one back-office web application and one connected mobile application. Give office employees a responsive self-service workspace. Share HR services between both clients.
- Make the **work order** the obligation to deliver service. A **visit** is one scheduled attempt. A **ticket** records the customer conversation. A **shift** records planned availability. Keep separate histories and links between them.
- Retain the NestJS modular monolith and PostgreSQL. Deploy background workers independently from the API using the same domain code. Introduce separate services only when measured workload or ownership warrants it.
- Use **solERP** in customer-facing materials. Keep package names, database identifiers, deployment keys and existing URLs stable during the brand change. Inventory references in email, PDF, login, careers and support templates before cutover.

### Reading guide

| Decision | Sections |
|---|---|
| What exists and what should change? | 2–3 |
| How do customer service, dispatch, HR and billing connect? | 4–6 |
| What must engineering build and protect? | 7–10 |
| What ships first and how do we accept it? | 11–13 |

## 2. Baseline and gap register

**Reported** means described in the source plan. **Verify** means exercise the existing behavior and record evidence before extending it. **Add** means absent or incomplete in that plan. Release labels R0–R4 refer to section 11 and are separate from the original phases.

| Original phase | Reported position | Verify or complete | Add or improve |
|---|---|---|---|
| 0 · Platform | Mostly done. JWT, RBAC, audit, events, jobs, storage, numbering, PDF, email, web shell | R0 clean install, tenant boundaries, job execution, recovery and CI | R1 device sessions, approval history, durable events, feature dependencies |
| 1 · HRMS | Employee lifecycle, shifts, attendance, regularization, leave, expenses, payroll and payslips implemented | R0 payroll fixtures and attendance rules. Verify standalone self-service readiness | R1 mobile self-service, skills, leave conflicts and time approval. R2 payroll bridge |
| 2 · CRM and sales | Leads through contracts, quotations, orders, deliveries, invoices and credits implemented | R0 conversion, partial fulfillment, receipt and reversal tests | R1 sites, installed assets, ticket intake, service rates and coverage. R2 renewals |
| 3 · Inventory and purchase | Products, warehouses, ledger, orders, receipts and vendor bills implemented | R0 concurrent stock issues, costing and returns | R1 van stock, reservations and serials for tracked items. R2 lot control and cycle counts |
| 4 · Accounting | Core ledger, trial balance and statements at MVP | R0 balanced postings, reversals, fiscal locks and source traceability | R2 bank matching, aging and collections. R3 fixed assets and FX |
| 5 · Manufacturing | BOM, production, materials, output and scrap at MVP | R0 preserve existing production flow | R3 routing, capacity, material planning, quality and traceability |
| 6 · Logistics and customer experience | Shipment tracking partial | R1 distinguish shipment delivery from service completion | R1 support and service clocks. R2 portal, trips, delivery evidence, returns and document integrations |
| 7 · Projects and advanced tools | Projects, analytics, recruitment, reviews and Ask AI stage 1 in progress | R0 confirm available screens, APIs, career links, permission filters and actual coverage | R2 enterprise identity, integration APIs and reports. R3 language support. R4 optional AI |
| New · Field service | No dedicated execution workflow described | R0 confirm any existing job entities and reusable project links | R1 work orders, visits, dispatch, offline Engineer app, evidence and supervisor review |

Maintain a verification sheet per capability with owner, route, schema, test fixture, observed result, open defect and release. A screen alone does not establish that stock, payroll or journals reconcile.

## 3. Module improvements and ownership

### 3.1 Shared administration

- **Organization** — Separate the tenant, legal company, branch, department, cost center, warehouse and territory. A user may belong to multiple companies. Require an active context. Restrict postings, sequences and fiscal periods to one company. Use explicit paired documents for future intercompany transfers.
- **Master data** — Keep a shared Party with customer and vendor roles, multiple contacts, service and bill-to addresses, tax identifiers, payment terms, credit limits and ownership. Preview merges, preserve old references and retain transaction snapshots when addresses or prices change.
- **Configuration** — Version custom fields, conditional form rules, templates, holiday calendars, numbering and approval thresholds. Preview changes against sample records. Apply published versions to new work and preserve the versions used by existing documents.
- **Approvals** — One inbox for authorized requests, substitute approvers with expiry, reminders, escalation, comments, returns for correction and full decision history. Snapshot the policy on submission. Material changes invalidate approval. Prevent self-approval of payroll, expenses, credits and stock adjustments.
- **Data operations** — Import templates with dry run, duplicates, rejected rows and resumable batches. Audit bulk changes. Export only scoped fields with expiry and download history. Support search by phone, serial, customer, job number or invoice within the caller’s permissions.

### 3.2 CRM, sales and customer success

| Area | Proposed improvement | Operational result |
|---|---|---|
| Lead management | Capture source and communication preferences, deduplicate, route by territory or workload, time first contact and remind stale owners | Funnel by source with lost reasons and conversion history |
| Opportunities | Require next action, decision date, stage criteria, competitor and probability. Freeze forecast snapshots | Explain forecast changes and identify slipping deals |
| Pricing and sales | Price lists, service bundles, discount floors, margin approval, version comparison, acceptance evidence and expiry | Accepted terms flow into order lines without retyping |
| Account history | Combine activities, contracts, deliveries, assets, issues, visits and outstanding amounts under permission filters | Sales can follow up on renewals without seeing HR records |
| Support | Intake by staff, portal or inbound email. Deduplicate provider messages, thread replies, separate private notes, prioritize and escalate | Each case has an owner, response deadline and resolution path |
| Retention | Warranty, annual maintenance contract (AMC), renewal pipeline, feedback, complaints, knowledge articles and repeat-failure alerts | Expiring coverage creates one follow-up per renewal window |

### 3.3 HRMS and workforce operations

- **Recruit to deploy** — Preserve requisitions, careers, expiring candidate links, interview scorecards, offer and onboarding. Add headcount approval, duplicate candidate checks, joining tasks, probation review, issued equipment and required training. Create the employee once when an offer is accepted and joining is confirmed.
- **Skills and rostering** — Version skill levels and certifications with issuer, verification, expiry and renewal reminders. Plan shift swaps, breaks, rotating shifts, on-call duty and substitutions. Show availability and qualification to dispatch while hiding leave reasons and salary.
- **Employee self-service** — Shift roster, punches, missing punch requests, attendance calendar, leave balances, holiday list, expense receipt, claim status, payslips, documents, announcements and HR requests. Route sensitive profile and bank changes through separate verification. Managers see team exceptions and approvals.
- **Pay and benefits** — Effective-dated compensation, pay groups, arrears, incentives, advances, deductions, reimbursements, overtime review, variance report and approval before locking. Retain the payroll input snapshot and journal link. Route late corrections to an approved adjustment run.
- **Growth and exit** — Goals, performance cycles, training, promotion and transfer history. At exit, transfer open work, recover devices, tools and stock, settle claims and dues, revoke sessions and preserve the scoped alumni record. Resolve pending offline work through a supervisor.

### 3.4 ERP, manufacturing, logistics and projects

| Owner | Extend the existing workflow | Critical control |
|---|---|---|
| Sales and receivables | Partial shipment and invoicing, deposits, progress bills, credit holds, refunds, credit notes, collections and disputed balances | Track ordered, delivered, invoiced and credited quantities per line |
| Procurement | Requisition → supplier requests for quote → comparison → approval → purchase order → partial receipt → bill → payment. Include service purchases and supplier ratings | Match order, receipt or service acceptance, and bill within configured tolerances. Hold exceptions |
| Inventory | Bins, van locations, barcode scan, serial and lot history, expiry, transfers in transit, min/max replenishment, damaged stock, physical counts and return authorization | Distinguish reserved, available, quarantined and issued stock. Post adjustments with reason and approval |
| Finance | Cost centers, budgets, receivable/payable aging, bank import and reconciliation, cash flow, period close, fixed assets, depreciation, foreign currency and revaluation | Enforce balanced journals and unique source postings. Reverse with linked entries. Preserve exchange rate and rounding policy |
| Manufacturing | Version BOMs, work centers, routing, material requirements planning, capacity, work in progress, subcontracting, quality holds, rework and scrap | Trace finished serials to components and customer assets. Compare planned and actual cost |
| Logistics | Dispatch manifest, vehicle, driver, trip, delivery window, proof of delivery, failed delivery, reverse pickup, replacement and repair depot | Delivery confirmation links to shipment. Service acceptance links to visit. A return needs inspection before resale |
| Projects | Dependencies, milestone acceptance, resource allocation, budgets, time and materials or fixed price, change requests and profitability | A linked visit supplies time and cost once. Lock the billing owner to project or service per charge |

**India deployment workstream.** Preserve the GST invoice and PF, ESI, professional tax and TDS configuration described in the baseline. Plan versioned company and jurisdiction settings, IRN and e-way bill adapters, correction and cancellation states, reconciliation exports, Form 16 and challan workflows. Record submission references and uncertain results for reconciliation before retry. Have finance and payroll owners validate applicable rules, formats and effective dates against approved examples before activating each workflow. This plan makes no statutory certification claim.


## 4. Field service from request to settlement

### 4.1 Records and relationships

| Record | Owner and information | Relationship |
|---|---|---|
| Service site | CRM owns address, coordinates when needed, access hours, contact, instructions and time zone | One customer can operate many sites. Record the bill-to party separately |
| Installed asset | Service owns model, serial, installation, commissioning, location history, meter, warranty, service history and retirement | Link to delivered serial when available. Allow customer-owned equipment without a sale |
| Coverage | Contracts owns effective dates, covered assets, labor, travel, parts, exclusions, visit allowance, rates and priority | Snapshot the applicable revision and entitlement decision on the work order |
| Ticket | Support owns thread, channel, severity, clocks, owner, resolution and feedback | May resolve remotely or generate one or more work orders |
| Work order | Service owns type, scope, primary site, assets, priority, source, estimate, approvals and completion | May originate from ticket, installation order, project, maintenance plan or manual request |
| Visit and assignment | Dispatch owns appointment window, travel buffer, crew, lead engineer and assignment revision | Multiple visits per order, multiple engineers per visit, separate time for each person |
| Service report | Engineer submits findings, checklist revision, evidence, parts, time, follow-up and acknowledgment | One accepted revision per visit. Corrections create linked revisions |
| Settlement | Inventory, HR and finance own their respective postings | Track separate results against each accepted report line and source ID |

### 4.2 Operating sequence

1. **Intake.** Identify customer, site and asset. Flag open duplicates by asset and symptom. Capture impact, priority, contact preference and preferred slot. Attempt remote resolution or raise a work order.
2. **Scope.** Choose installation, breakdown, preventive service, inspection, repair, replacement or decommissioning. Check warranty and contract limits. Reserve the entitlement atomically. For uncovered work obtain an accepted estimate or an authorized exception before chargeable work begins.
3. **Plan.** Filter by branch, territory, active employment, skill validity through visit end, roster, approved leave, overlapping assignments, site access and travel time. Rank eligible staff by availability, distance when available and workload. Show exclusion reasons. Reserve required parts and tools.
4. **Commit.** Recheck conflicts in the booking transaction. Store crew and lead, appointment window and revision. Notify the customer and crew. Start an acknowledgment timer. Declines or missed acknowledgments return to dispatch with a reason.
5. **Execute.** Engineer confirms arrival and asset, completes the published checklist, records readings, defects, before/after evidence, labor, materials and customer response. Allow stop-work, no access, wrong asset and missing part outcomes. Escalate critical issues to the named supervisor.
6. **Review.** Supervisor checks evidence, exceptions, overlapping time and actual quantities. Request corrections with field-specific comments. Incomplete work creates a linked return visit or procurement request. Preserve the first visit and costs.
7. **Settle.** Post confirmed consumption, route time and expenses to approval, price eligible charges and generate a draft invoice or no-charge reason. Track pending and failed outputs independently. Finance authorizes issue. A customer payment updates receivables independently of operational closure.
8. **Close.** Send the approved customer report, resolve the ticket when all required work is complete, update asset history and maintenance dates, request feedback and create follow-up actions. Reopening preserves previous reports, postings and deadlines.

### 4.3 States and exception rules

| Record | Normal progression | Exceptions and authority |
|---|---|---|
| Ticket | New → assigned → in progress → resolved → closed | Waiting for customer, escalated, duplicate, reopened. Support owns closure |
| Work order | Draft → approved → scheduled → in progress → review → completed → closed | Blocked, awaiting parts, awaiting customer, cancelled. Supervisor completes once all required tasks pass. Close after downstream outcomes are recorded |
| Visit | Offered → accepted → traveling → on site → working → submitted → reviewed | Declined, paused, rescheduled, aborted, correction requested. Dispatcher owns reassignment, engineer owns activity, reviewer owns disposition |
| Billing | Unassessed → covered or chargeable → draft if chargeable → issued → partially paid → paid | Approval hold, disputed, credited, written off. Finance owns posting |
| Time | Draft → submitted → approved → exported → locked | Returned, rejected, corrected by adjustment. HR owns pay rules |

Every transition records actor, server time, device occurrence time where applicable, old/new state, reason, revision and correlation ID. Reject illegal transitions. Cancellation releases unused reservations, stops future reminders and requires reconciliation of work already performed. A declined visit never cancels the customer’s order automatically.

**SLA policy.** Maintain separate first-response, arrival and resolution deadlines. Use the contract calendar, holidays, priority and site zone. Record actual pause intervals and allowed reasons. Reassignment preserves elapsed time. Notify assigned owner at a configurable warning threshold, escalate breaches and retain the reason for any manual override.

**Preventive maintenance.** Support fixed-calendar, last-completion and meter-based schedules. Generate upcoming work in a rolling window. Enforce uniqueness by company, plan, asset and occurrence. Flag missed occurrences for review. Suspend generation on retired assets or expired agreements. A resumed scheduler must safely replay missed windows.

**Inspection builder.** Publish immutable, asset-specific form versions with sections, required and conditional questions, repeatable components, units, thresholds, photos, comments and sign-off. A failed reading can create a corrective task with owner and due date. Keep the downloaded version through submission unless explicitly withdrawn, in which case preserve the draft for review.

## 5. Engineer mobile application

**Proposed delivery** — React Native with Expo development builds, TypeScript and SQLite, Android pilot first. Validate secure local storage, camera, barcode, push, file transfer and background behavior on actual pilot devices before confirming the stack. Maintain iOS-compatible API contracts. Every business action reaches the existing backend when online or through a durable queue when connectivity returns.

| Workspace | Engineer actions | Offline behavior |
|---|---|---|
| Today | See shift, urgent changes, next job, overdue acknowledgments and download readiness | Show last successful refresh and whether all job materials are available |
| Jobs | Accept or decline, open directions, call site contact, view recent asset history, check parts and access notes | Cache assigned visits only. Offline acceptance stays provisional until confirmed |
| Visit | Scan asset, record travel, arrival, work and pauses, complete forms, photos, notes and customer signature or refusal reason | Autosave each change, recover after restart, queue evidence separately |
| My stock | Review van balance, reserve or request parts, scan serial, consume, return unused or mark defective | Show cached balance and pending usage separately. Server validates stock |
| My HR | Punch, review shift, request leave or regularization, submit expense and receipt, view payslip | Queue punches and drafts. Require online confirmation for approvals, live balances and payslip access |
| Inbox and sync | See appointment changes, approval decisions, correction requests, pending uploads and failed items | Expose pending count, oldest change, retry, conflict reason and support reference |

### Offline contract

1. On authenticated sign-in, register the device, resolve company and permissions, then download the authorized assignment window, reference lists and form versions. Provide an explicit download check before travel.
2. Persist each draft update and queued command together locally. Store command ID, device ID, entity ID, expected version, assignment revision, captured time, local sequence, dependencies and payload version. Protect local records and files. Keep credentials in platform secure storage.
3. On reconnect, refresh access and fetch revocations and assignment changes. Upload eligible attachments using resumable transfers, verify checksums and wait for server acceptance. Submit commands in dependency order per visit. A failed photo for one job must leave other jobs free to sync.
4. The server rechecks access and business rules for each command. Return accepted, duplicate, conflict, rejected or retryable with authoritative version and next action. Retry transient failures with capped backoff and jitter. Allow manual sync without background execution.
5. Pull paginated deltas including removals. Advance the opaque cursor only after the page commits locally. An expired cursor triggers a fresh authorized snapshot while preserving unacknowledged commands. Delete acknowledged temporary media under the configured retention policy.

| Collision | Resolution |
|---|---|
| Dispatcher reassigns while engineer is offline | Block automatic completion under the old assignment. Route eligible evidence to restricted supervisor review. Never transfer the original engineer’s time to the replacement |
| Two people issue the last serial | One committed movement succeeds. Put the other line in stock reconciliation. Preserve the field observation |
| Device clock differs or punches overlap | Keep both time sources and flag for regularization. Never silently rewrite paid hours |
| Upload succeeded but response was lost | Retry with the same command ID and checksum. Return the recorded result |
| Signature declined or customer absent | Record reason and alternative evidence. Apply the contract-specific supervisor approval rule |
| Device lost, employment ended or feature disabled | Revoke server access immediately. Expire offline access after a configured lease and purge restricted caches on next contact. Do not promise immediate remote deletion while disconnected |

**Location policy proposal.** Default to optional point-in-time location at attendance or job events with a visible purpose and accuracy indicator. Provide a reason and review path when permission is denied or the location cannot be established. Keep continuous tracking out of the pilot. Limit retention and supervisor access separately from routine job history.

## 6. Worked example and reconciliation rules

A customer reports a pump fault. The AMC includes labor and excludes replacement parts. Engineer A is on approved leave, so dispatch books Engineer B. B works offline from 10:00 to 11:30, fits two seals and captures a signed report. The connection drops after submission and the phone retries.

| System | Expected result after approval and retry |
|---|---|
| Service | One accepted report, one consumed visit allowance, two seals linked to the pump and one customer copy |
| HRMS | 90 minutes of job labor for B. An eight-hour attendance record stays eight hours. Overtime follows a separate approval |
| Inventory | Van stock falls from five seals to three. At ₹300 carrying cost each, the issue costs ₹600 |
| Sales | Two seals at ₹500 each produce a ₹1,000 draft before applicable tax. Covered labor contributes zero billable amount |
| Finance | ₹400 parts margin before labor, travel and overhead. Invoice and stock journals each reference their own source once |
| CRM | Ticket resolved after service review. The account timeline shows outcome and next service date |

If only one seal was used, record a linked return or correction for the other. Amend a draft or issue an approved credit against an issued invoice. Keep the original evidence. For a fully covered job, retain costs and a zero-charge decision without creating an unintended receivable.

**Keep four time measures separate.** Attendance measures presence, visit logs allocate effort, approved payroll inputs determine compensation and contract rules determine billable units. Travel, breaks, standby and overlapping crew hours require separate categories. A single visit can supply a project timesheet and a payroll input without creating a second payable interval.


## 7. Target architecture

```mermaid
flowchart TD
    Web["Next.js staff and self-service"] --> API["NestJS API"]
    App["Engineer app and local queue"] --> API
    Portal["Customer portal"] --> API
    API --> Policy["Identity, company, features and scope"]
    Policy --> Domains["CRM, service, HRMS, ERP and projects"]
    Domains --> DB["PostgreSQL records and outbox"]
    DB --> Relay["Outbox relay"]
    Relay --> Queue["Redis and BullMQ"]
    Queue --> Worker["Workers and scheduler"]
    Worker --> Domains
    Worker --> External["Email, push and provider adapters"]
    App -->|Authorized upload| Files["Private object storage"]
    Domains --> Files
```

### 7.1 Preserve and extend the workspace

| Location | Responsibility |
|---|---|
| `backend/src/core/` | Retain auth, RBAC, company, Prisma, audit, events, jobs, storage, numbering, PDFs, email, Ask, logging and health. Add scoped command processing, outbox, device registry, approval policy and integration adapters |
| `backend/src/modules/` | Keep HRMS, CRM, ERP, projects and analytics. Add `service/` for assets, tickets, contracts integration, maintenance, work orders, dispatch, visits, inspections and settlement coordination |
| `backend/prisma/schema/` | Extend existing multi-file PostgreSQL model with additive migrations. Retain UUIDv7 and decimal arithmetic |
| `frontend/` | Preserve Next.js App Router, React, Tailwind, Radix, query hooks, Axios, Zustand, forms and tables. Add support queues, dispatch calendar, review, reconciliation and employee workspace |
| `mobile/` | New Engineer app, local migrations, device adapters, offline queue and screen flows |
| `packages/contracts/` | Versioned OpenAPI-derived clients, command schemas, error codes and compatible fixtures. Keep database entities and privileged calculations server-side |
| Worker entry point | Run dispatch reminders, scheduled maintenance, PDF generation, notifications, integration retries and reporting separately from HTTP requests |

The baseline lists NestJS 10, Prisma 7.10.1, Next.js 16.4.6 and React 19.3.0. Confirm the lockfile before implementation. It also lists BullMQ and `@nestjs/bull` together. Inspect actual producers, processors, retry behavior and queue names before choosing a single supported integration and draining old queues. Verify the listed validation package and preserve existing DTO behavior during cleanup.

### 7.2 Access and module dependencies

Preserve the documented guard order of authentication → numeric feature entitlement → permission and data scope → throttling. Resolve membership and company before evaluating scoped features. Retain the documented 120 requests/minute baseline for initial testing. Set measured budgets for login, sync, upload and export independently.

Effective access requires a licensed and enabled module, permitted action, company membership, record scope and allowed fields. Use the same policy for APIs, deep links, exports, workers, search, reports, signed files and Ask AI. Register new numeric codes after checking the current registry. Reserve existing code 900 for Ask AI.

| Feature configuration | Expected behavior |
|---|---|
| Field service with HRMS | Dispatch by employee eligibility, shift and leave. Send approved time to HR |
| Field service without HRMS | Use a scoped technician profile and availability calendar. Hide HR actions and payroll exports |
| Inventory disabled | Record descriptive parts and manual review. Do not assert stock availability or generate movements |
| Sales or accounting disabled | Export accepted service lines to a configured handoff queue. Expose unposted status |
| Module disabled mid-job | Block new dependent operations, preserve history, notify administrators and reconcile pending work before reactivation |

### 7.3 Transaction boundaries and failure handling

- Within one database transaction, validate the command, lock or version-check the affected rows, change domain records and persist audit, command result and outbox events. Keep provider calls outside this transaction.
- A relay enqueues committed events. Consumers deduplicate by company, event ID and handler. Persist downstream document IDs with processing results. Assume repeated delivery. Replay a failed step without reissuing successful documents.
- Use synchronous domain services for required atomic changes such as a stock movement and its balance. Use tracked asynchronous steps for supervisor notifications, report generation and downstream draft creation. Allow independent HR review when a stock discrepancy blocks billing.
- Record settlement status per destination as pending, succeeded, exception or waived with authority and reason. Surface aged exceptions to an owner. For uncertain provider responses, query by external reference before repeating the request.
- Example events include `VisitAssigned.v1`, `LeaveApproved.v1`, `VisitReportAccepted.v1`, `StockIssued.v1`, `TimeApproved.v1` and `InvoiceIssued.v1`. Include event ID, company, source version, occurrence time and correlation ID. Keep sensitive attachments and payroll values out of event payloads.

### 7.4 ACID requirements for every write path

**Release rule.** One accepted business command produces one committed business effect, even if the client sends it repeatedly. ACID protects a local PostgreSQL transaction. Idempotency protects the same intent across retries. Domain constraints also protect against two clients using different keys for the same underlying operation.

| Property | solERP implementation requirement |
|---|---|
| Atomicity | Pass one Prisma transaction client to every participating repository. Commit the domain changes, audit row, receipt and outbox together or roll them all back. A nested service must never silently use the global client |
| Consistency | Use scoped foreign keys, unique business references, quantity checks, valid state transitions and decimal amounts. Validate cross-row invariants such as balanced journal totals before posting. Prevent subsequent edits to posted lines |
| Isolation | Use Read Committed with conditional writes or explicit locks for known rows. Use exclusion constraints for overlapping bookings and Serializable transactions for cross-row decisions without a reliable lock target. Recheck invariants inside the transaction |
| Durability | Acknowledge success only after commit. Require durable PostgreSQL writes and a tested backup and recovery plan. Treat Redis as disposable. Define acceptable failover loss explicitly and require synchronous replication where acknowledged writes must survive primary loss |

### 7.5 Business transaction boundaries

Each row defines a single local commit. An order, its later payment and a subsequent return are separate commands with linked records. Never keep a database transaction open while a person reviews a request or a provider responds.

| Command | Commit together | Concurrency and duplicate protection |
|---|---|---|
| Convert lead | Party resolution, contact, deal and conversion reference | Lock the lead and enforce one conversion per source lead |
| Book visit | Crew reservations, assignment revision and appointment | Recheck roster and absence under a shared employee scheduling lock. Enforce no overlapping active bookings |
| Accept visit report | Accepted revision, completed tasks, coverage consumption and pending settlement records | Require current assignment and report version. Consume a reserved allowance once. Separate downstream commands use stable source-line IDs |
| Issue stock or receive goods | Source quantities, serial custody, stock movement, balance, valuation and required local journal | Lock locations and items in stable order. Decrement only when sufficient eligible stock remains. Enforce one movement per source operation and line |
| Issue invoice | Final number, frozen lines and taxes, receivable, allocations and balanced journal when local accounting is enabled | Lock billable source lines and check remaining quantity. Multiple partial invoices must use distinct allocation IDs |
| Apply confirmed payment | Payment receipt, allocation rows, invoice balances, unapplied credit if allowed and journal | Unique provider account plus payment reference within company. Lock invoices in stable order. Prevent over-allocation even with distinct payment keys |
| Finalize payroll | Approved snapshot reference, pay-period lock, payable and balanced journal, payslip generation requests | Stage calculations separately. Verify the input revision and enforce one regular finalization per company, pay group and period. Adjustments use separate linked runs |
| Approve leave | Decision, balance consumption, calendar block and conflicts for dispatch | Lock employee calendar and balance, recheck remaining leave, deduct once per request |
| Reverse posting | Reversal lines, restored allocations and original reference | Lock source and enforce remaining reversible amount. Retain both documents |

When accounting is external, commit a pending handoff with the source record and reconcile the external reference. Never mark an external posting complete from queue acceptance alone.

### 7.6 Idempotent request contract

1. **Generate once per intent.** Web and mobile clients create a UUID before the first submission and persist it through timeouts, restarts and token refresh. Require an `Idempotency-Key` header for state-changing business requests. For mobile batches use each item’s `commandId` as its key so items can be regrouped and retried independently. A deliberate correction gets a new key and references the original.
2. **Scope and fingerprint.** Authenticate and authorize first. Use a database unique constraint on `(tenant_id, company_id, principal_id, idempotency_key)`. Store a fingerprint of normalized operation, API version, target, expected revision and validated payload, including attachment references. Exclude changing transport headers. Compare the fingerprint before replaying a result.
3. **Claim atomically.** Inside one short transaction insert a receipt using `INSERT ... ON CONFLICT DO NOTHING RETURNING id`. Only the inserting transaction may execute the mutation. A competing insert waits within a bounded timeout. If the first transaction rolls back, a contender can claim the key. On conflict read the committed receipt from the primary, using a fresh transaction if the current snapshot cannot see it.
4. **Execute or replay.** For a new claim recheck current business state, perform the command and save the response status, stable result IDs, committed revision, audit and outbox before commit. For an existing claim verify current disclosure permissions and replay the recorded result before checking mutable business preconditions. This lets a retry succeed after its own first attempt advanced the revision.
5. **Recover safely.** On deadlock or serialization failure roll back and retry the entire local transaction with the same key, bounded jitter and at most three total attempts. If commit outcome is unknown, resolve by the same key on the primary. Never generate a replacement key to escape uncertainty.
6. **Retain evidence.** Keep receipts through the longest supported offline and retry windows plus a safety margin. Retain durable business references for the life of the underlying records. Reject stale commands outside the supported window for reconciliation when prior execution cannot be determined. Never store bearer credentials, signed links or unnecessary HR data in replay responses.

| Condition | Response and client behavior |
|---|---|
| Required key missing | 400 `IDEMPOTENCY_KEY_REQUIRED`. No writes |
| Same key and same intent already committed | Replay original success status and stable result with `Idempotency-Replayed: true` after permission checks |
| Same key with changed target, revision or payload | 409 `IDEMPOTENCY_KEY_REUSED`. Do not execute |
| Another request still owns the claim after bounded wait | Roll back the waiting transaction. Return 409 `REQUEST_IN_PROGRESS` with Retry-After. Reuse the same key |
| Durable asynchronous operation accepted | 202 with the same operation ID and status URL on replay. Poll for completion |
| Failed validation, stale state or denied access | Return the relevant 4xx code. No partial domain changes. Refresh state before submitting corrected intent |
| Timeout, connection loss or transient 5xx | Retry with the original key and unchanged payload. Escalate persistent ambiguity to reconciliation |

**Example.** A phone submits `cmd-039` for visit version 8. PostgreSQL commits version 9, but the connection fails before the response arrives. The retry still carries version 8 and the same key. Return the saved version 9 receipt. A new command against version 8 must fail the stale-version check.

### 7.7 Background jobs, payments and external effects

- Commit the consumer inbox marker and its local business effect together. Acknowledge the queue only after commit. Use a unique event and handler pair within company scope. A failed consumer must leave the event retryable.
- For outgoing payments create a pending attempt and outbox event first. Send a stable provider idempotency reference outside the transaction. If the result is uncertain, reconcile with the provider before retrying. Without provider deduplication or lookup, hold for manual investigation.
- For incoming callbacks verify the sender, scope the provider account, deduplicate event IDs and enforce a unique business payment reference across different events. Apply only valid state transitions. A delayed pending event cannot undo a confirmed payment.
- Monitor replay rate, conflicting payloads, transaction retries, lock waits, unresolved provider attempts and reconciliation age. Test with separate database connections and injected failures. Do not claim exactly-once delivery across external systems.

## 8. Data and API contracts

### 8.1 Proposed persistence rules

| Records | Constraint or index |
|---|---|
| Site, asset, asset location history | Company-scoped foreign keys. Search by customer, site and serial. Preserve dated transfers |
| Contract revision, coverage reservation | Effective interval and covered asset. Reserve allowance under lock and release on cancellation |
| Work order, task, visit, assignment | Unique document sequence by company, type and fiscal year. Index open work by branch, priority and due date |
| Engineer booking | Protect overlapping active time ranges per company and engineer in the database. Model crew members individually. Revalidate leave on booking and flag subsequent conflicts |
| Form version, submission, attachment | Immutable published version, report revision, upload owner, content hash and scan status. Require accepted evidence before final review |
| Part usage, movement, charge, time entry | Unique source line and operation per destination. Corrections get a new ID and original reference |
| Device, command receipt, outbox, consumer inbox | Unique key per tenant, company and principal as specified in §7.6. Reject changed payload under an existing key. Index pending events by next attempt |
| Audit and revisions | Actor, delegated authority, company, request ID, reason and redacted change summary. Restrict mutation and audit access |

Use UTC instants plus site time zone and local work date. Test overnight shifts and fiscal boundaries. Store money as fixed precision with currency, quantities with units, and rate and tax snapshots at issue. Define conversion and rounding per company policy. Do not rebuild old invoices from current prices.

### 8.2 Proposed endpoint families

These paths are design contracts for new endpoints. Map existing handlers before adding routes.

| Method and path | Contract |
|---|---|
| `POST /v1/service/tickets` | Validate party, site, asset and external message reference. Return ticket and deadlines |
| `POST /v1/work-orders` | Link source, coverage, estimate and tasks. Return validation holds |
| `GET /v1/dispatch/availability` | Return eligible crew and exclusion reasons given time range, territory and skills |
| `POST /v1/work-orders/{id}/visits` | Atomically reserve appointment and crew. Reject stale or conflicting bookings |
| `GET /v1/mobile/bootstrap` and `GET /v1/mobile/changes?cursor=…` | Scoped snapshot or deltas, removals, server time, feature set and next cursor |
| `POST /v1/mobile/commands` | Bounded batch of independently acknowledged commands. Reuse the same domain handlers as web |
| `POST /v1/uploads` and `POST /v1/uploads/{id}/complete` | Authorize owner and purpose, issue short-lived upload access, validate checksum and scan state |
| `POST /v1/visits/{id}/review` | Accept revision or return with comments. Produce settlement references |
| `GET /v1/work-orders/{id}/settlement` | Return only permitted status, documents and unresolved exceptions |
| HRMS adapter | Reuse existing attendance, leave, claim and payslip handlers. Add mobile projections where needed |

Example command inside a sync batch, with illustrative IDs.

```json
{
  "commandId": "cmd-039",
  "type": "SubmitVisitReport",
  "schemaVersion": 1,
  "visitId": "visit-417",
  "expectedVersion": 8,
  "assignmentRevision": 2,
  "occurredAt": "2026-12-26T11:30:00+05:30",
  "payload": {
    "reportRevision": 1,
    "formVersionId": "pump-v3",
    "answerSetId": "answers-34",
    "attachmentIds": ["photo-51", "signature-52"],
    "timeEntryIds": ["time-11"],
    "usageLineIds": ["part-21"],
    "outcome": "resolved"
  }
}
```

Derive actor and company from the authenticated session. Verify every linked ID belongs to this visit and authorized context. On first acceptance return the receipt and new version. A duplicate receives the original receipt after authorization. A stale assignment returns `ASSIGNMENT_CHANGED` with the permitted recovery action. Use HTTP 409 for single-command conflicts, 422 for invalid business input and 429 with a retry delay for throttling. For a mixed batch return one result per command.

## 9. Roles, information protection and integrations

| Role | Default scope | Restricted action |
|---|---|---|
| Company administrator | Configuration, membership, entitlements and audit | No automatic payroll or financial approval |
| Sales and support | Assigned accounts, cases, contracts and quotes | No employee pay or private HR notes |
| Dispatcher | Territory schedule, skills, availability, job status | No medical details, pay rates or invoice posting |
| Engineer | Assigned sites, own work, own claims and HR records | No self-approval, unrelated history or customer credit data |
| Supervisor | Team reports, exceptions, follow-up and time review | No approval of own submissions |
| Warehouse | Assigned locations, issues, returns and counts | No unapproved write-off |
| HR and payroll | Authorized employee groups, payroll preparation or approval | Separate pay preparation from release |
| Finance | Approved charges, journals, credits and reconciliation | No alteration of signed field evidence |
| Customer portal user | Explicitly granted accounts and sites | No internal notes, engineer HR data or internal costs |
| Auditor | Time-limited read and authorized export | No operational writes |

**Identity and data operations.** Keep web cookie and mobile bearer flows distinct. Require CSRF protection for cookie-authenticated writes, revocable mobile sessions, secure credential storage and MFA for privileged access before pilot. Add SSO and automated provisioning for enterprise rollout. Recheck permissions when issuing downloads and dispatching reports. Separate tenants in object keys, cache keys, job payloads, search and export tasks. Test negative access across every boundary.

**Evidence and privacy.** Use private storage, constrained uploads, file-type and size checks, quarantine, scanning and expiring links. Bind customer acknowledgment to report revision, signer role and time. Separate internal evidence from customer-safe attachments. Configure retention, authorized deletion, holds and export audit by data class. Redact credentials, salary, coordinates and document contents from logs and push previews.

**Integrations.** Provide scoped, expiring API credentials, versioned webhooks, delivery logs, replay and per-tenant quotas. Prioritize email and push, then customer messaging preferences, maps, bank imports, tax providers, payroll exports and identity providers. Keep a manual fallback and reconcile totals for every financial integration.

**Customer portal.** Invite contacts to specific sites. Allow ticket creation, asset history, appointment confirmation, estimate approval, approved report download, invoice access, dispute and feedback. Revoke access on contact removal. Require a new approval when commercial terms change.

## 10. Reporting and production operations

### Metrics with explicit definitions

| Metric | Calculation | Owner |
|---|---|---|
| First-visit resolution | Eligible completed repair orders resolved in one visit with no same-fault reopen in 7 days ÷ eligible completed repairs observed for the full 7 days | Service |
| SLA attainment | Eligible deadlines met ÷ eligible deadlines due, including still-open overdue items, split by clock | Support |
| Engineer utilization | Approved non-overlapping productive minutes ÷ available roster minutes after leave and excluded breaks | Operations |
| Unbilled work | Sum of approved chargeable amounts without an invoice allocation, grouped by age and company currency | Finance |
| Job contribution | Net service revenue less parts, allocated labor, travel and subcontract cost. Show contract revenue allocation separately | Finance |
| Payroll exceptions | Unresolved missing punches, overlaps and unapproved overtime by pay period | HR |
| Stock variance | Counted quantity minus recorded on-hand at count cut-off, by item and location | Warehouse |
| Sales conversion | Won deals ÷ won plus lost deals closed in period, excluding open deals | Sales |
| Sync health | Oldest pending command, conflicts by reason and time from reconnect to acknowledgment | Engineering |

Show data freshness and drill-down to permitted source records. Handle zero denominators as unavailable. Add scoped custom reports, scheduled email links, saved filters and multilingual/RTL presentation. Retain Ask AI stage 1 normalization, intent registry, date parsing and parameterized read handlers. Later add classification and grounded summaries with source links. Evaluate text-to-SQL only on approved read views with scope checks, query budgets, redaction and regression tests. Keep write actions outside Ask AI.

### Delivery and reliability

- **R0 environment** — Dockerfiles for web and API/worker, Compose for PostgreSQL, Redis, MinIO, local mail capture and Caddy. Add safe environment examples, migration and seed instructions, and GitHub Actions. Isolate demo credentials from production and rotate any reused secrets.
- **CI gates** — Lint, types, unit tests, PostgreSQL and queue integration tests, migration rehearsal, API compatibility, browser workflows, mobile offline tests, dependency review and reproducible build. Promote a tested artifact through staging and a limited pilot.
- **Operations** — Correlate Pino logs, metrics and traces by request, company and work order. Alert on queue lag, failed postings, duplicate movement attempts, upload backlog, overdue sync, SLA scheduler delays and backup failures. Give support a redacted diagnostic view.
- **Recovery** — Back up PostgreSQL and version evidence objects. Rehearse restore into an isolated environment, compare ledger totals and object references, then safely resume consumers. Proposed pilot recovery goals are at most 15 minutes of database loss and restoration within four hours. Validate separately for media and provider reconciliation.
- **Provisional performance targets** — At 100 concurrent staff sessions and 50 reconnecting phones with 20 queued commands each, aim for p95 ordinary reads under 500 ms and p95 single writes under one second excluding media and external calls. Recover 95% of those command queues within two minutes on stable connectivity. Measure API, database and queue time separately. These are test targets, not measured performance.


## 11. Release sequence and migration

Prioritize one branch and one service type first. Sequence by dependencies and acceptance evidence. Estimate dates after R0 establishes the actual code baseline and staffing.

| Release | Scope and accountable leads | Exit evidence |
|---|---|---|
| R0 · Establish baseline | Engineering and QA verify reported modules, build CI, map permissions, test restore and inventory existing data | Fresh install, upgrade rehearsal, passing baseline flows, tenant tests, ACID and retry tests for existing writes, and documented gaps |
| R1 · Connected pilot | Service, HR and warehouse run ticket to reviewed visit, basic AMC, dispatch, offline app, time review, parts, evidence, draft billing and employee self-service | Section 6 reconciles on a real phone after offline replay. Finance and HR sign off on manual handoffs |
| R2 · Operational rollout | Finance, HR and customer operations add controlled payroll and billing automation, maintenance generation, portal, renewals, logistics, bank matching, enterprise identity, webhooks and reports | Parallel payroll and invoice reconciliation, accepted exception queues, portal isolation and approved provider workflows |
| R3 · Enterprise depth | Operations and finance extend manufacturing, procurement, fixed assets, currency, group reporting, intercompany workflows and localization | Close and consolidate a test period, trace a production lot, validate regional configuration and agreed peak load |
| R4 · Optimization | Product and data teams evaluate routing suggestions, predictive maintenance and additional Ask AI stages | Demonstrated improvement against baseline, human override, permission regression suite and disable switch |

Move any prerequisite for a particular customer’s live payroll, invoicing or operating region ahead of that customer’s go-live. Keep the affected output in review or sandbox until accepted.

### Migration and rollback

1. Inventory existing tenant identifiers, numeric feature codes, employee logins, service-like project tasks, stock balances, contracts and posted documents. Record opening totals and unresolved duplicates.
2. Add new tables and nullable links behind disabled features. Map legacy IDs, normalize addresses into sites, import assets and validate serials. Leave unknown warranties unconfirmed. Never infer employment from a user name.
3. Backfill in repeatable batches with dry-run counts and rejects. Compare per-company employee counts, open orders, leave balances, stock by location, receivables and trial balance. Require an owner for each variance.
4. Pilot read-only schedules, then enable dispatch and field submissions. Shadow calculated outputs against the existing process for one full pay cycle and billing cycle. Choose one posting authority per destination.
5. On rollback stop new assignments and posting consumers, preserve receipts, outbox and unsynced work, revert compatible application builds and reconcile in-flight documents. Correct committed postings with reversals. Retire old columns only after supported mobile versions have migrated.

## 12. Acceptance suite

| ID | Scenario | Required outcome |
|---|---|---|
| A01 | Convert the same qualified lead twice after timeout | One party and conversion result. Retain contacts and deal links |
| A02 | Ship part of an order, invoice it, return one item and issue a credit | Remaining quantities, warehouse movement, receivable and journals reconcile |
| A03 | Receive fewer items than billed by a vendor | Hold the unmatched quantity for review. No duplicate goods receipt |
| A04 | Produce finished goods with scrap | Component issue, output, scrap and cost reconcile |
| A05 | Two dispatchers book one engineer at overlapping times | One booking succeeds. The other receives a conflict and can choose another slot |
| A06 | Approve leave after dispatch or let a required certificate expire | Flag affected visits, notify dispatch and require eligible reassignment before execution |
| A07 | Kill the app offline after adding photos and restart it | Recover drafts and queue, resume uploads, accept one report |
| A08 | Reassign an offline job, then sync the old device | Reject stale completion, preserve authorized review path and prevent duplicate charges |
| A09 | Retry the worked example after a lost response | Three seals remain, 90 job minutes, one ₹1,000 pre-tax draft, one entitlement consumed |
| A10 | Submit a failed inspection and revisit after receiving parts | Preserve first findings, costs and SLA history. Resolve only after corrective work |
| A11 | Run maintenance generation twice and attempt to overuse a contract limit | One work order per occurrence and no double allocation of the last entitlement |
| A12 | Submit late time after payroll lock | Preserve payslip and original journal. Create an authorized adjustment request |
| A13 | Change tenant, branch or site identifiers in API, file, export, portal and Ask requests | No cross-scope data or unauthorized changes. Retain a redacted audit event |
| A14 | Disable a licensed module while commands are queued | Deny unauthorized processing, expose blocked items and preserve accepted history |
| A15 | Worker crashes after creating a financial document | Replay finds its source reference, avoids a duplicate and completes remaining steps |
| A16 | Restore backup and replay pending events | Trial balance, stock, open orders, evidence references and consumer receipts reconcile |
| A17 | Overnight shift crosses a holiday and the device clock is wrong | Retain timestamps, apply the correct calendar and request review of questionable hours |
| A18 | Customer declines signature and later disputes work | Preserve refusal reason and evidence, apply approval policy and trace any credit |
| A19 | Engineer exits with open work, cached jobs and van stock | Revoke access, transfer work, reconcile custody and enforce offline lease expiry |
| A20 | Customer approves an estimate and a new uncovered item is added | Block the incremental charge until updated authorization is recorded |
| A21 | Send 20 concurrent identical stock issues using one key | One committed movement, one balance change and one logical outbox event. Retried callers converge on the same receipt |
| A22 | Reuse a key with a different amount or target | Return 409 without disclosing the original payload or writing another record |
| A23 | Fail after writing invoice lines but before journal completion | No invoice, allocation, partial journal, success receipt or event survives. Same-key retry succeeds once |
| A24 | Two different keys compete for the last unit or remaining leave balance | Only one succeeds. No negative balance |
| A25 | Lose the response immediately after commit and restart the API with empty Redis | Same-key retry returns the saved result without repeating the mutation |
| A26 | Deliver two different webhook events for the same confirmed payment, followed by a stale pending event | One receipt, allocation and journal. Confirmed state remains intact |
| A27 | Force a deadlock or serialization failure during payroll finalization | Bounded retry commits one regular run and balanced journal or leaves no partial finalization |
| A28 | Revoke permission between successful submission and replay | No sensitive result is returned and no mutation is repeated |

**Definition of done.** Each implemented capability needs a named owner, positive and denied permission tests, feature-off behavior, audit history, clear recovery from failure, migration coverage and relevant reconciliation checks. Mobile capabilities also require interrupted-network, restart, accessibility and supported-version tests.

## 13. First development backlog and decisions before UI

| Order | Deliverable | Depends on |
|---|---|---|
| 1 | Reproduce workspace and run baseline payroll, sales, purchasing, inventory and journal scenarios | Existing repository and isolated fixtures |
| 2 | Confirm company scope, feature registry, role matrix, mobile session, shared transaction runner, idempotency receipts and outbox | 1 |
| 3 | Create a pilot customer, two sites, pump, AMC, service rate, two engineers and van warehouse | 2 |
| 4 | Implement ticket, work order, eligibility check, booking and reassignment APIs | 3 |
| 5 | Build mobile bootstrap and offline proof on a physical Android device, including an interrupted photo upload | 2 and 4 |
| 6 | Add checklist, visit report, HR actions, time categories, stock issues and corrections | 3–5 |
| 7 | Connect review, durable events, draft invoice, time approval, exception handling and customer report | 6 |
| 8 | Run acceptance suite, compare pilot totals and rehearse rollback | 7 |

### Product decisions still open

| Decision | Working default | Why it matters |
|---|---|---|
| First service industry | Equipment repair and recurring inspections | Determines sample forms, asset hierarchy and parts |
| Device ownership and platforms | Android pilot with enrolled devices, proposed 24-hour offline lease | Affects local data retention, iOS work and field continuity |
| Service pricing | AMC plus time and materials, customer approval for uncovered work | Defines charge lines and entitlement rules |
| Time and location | Separate attendance and job timers, optional event location, manager-reviewed overtime | Determines HR workflow and exception states |
| Deployment | Shared application with tenant-scoped data and an option for isolated client deployments | Determines hosting, upgrades, restore and support model |
| Financial handoff | Drafts and supervised exports until parallel reconciliation succeeds | Prevents premature live posting |

**Next design brief.** Build the future UI around the dispatcher’s unassigned queue and calendar, the engineer’s Today and Visit workspaces, the supervisor’s evidence review, employee self-service and finance exceptions. Use the same pilot repair across all screens. Include empty, offline, stale, blocked, returned and completed states. Logo, colors and visual layouts belong to the next design phase.

### Existing development reference

The source lists `pnpm --filter bizcore-backend prisma:generate`, `pnpm --filter bizcore-backend prisma:migrate:dev`, `pnpm --filter bizcore-backend prisma:seed`, `pnpm dev:backend`, `pnpm dev:frontend` and `pnpm build`. Verify scripts against the checkout. Use the migration and seed commands only with an isolated development database. Keep credentials outside this plan.

