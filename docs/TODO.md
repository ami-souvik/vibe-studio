# Atelier Studio — Feature Roadmap & Competitive Gap Tracker

Compared against **Dzylo.ai** (primary competitor) on 2026-06-08.

---

## 🔴 Critical Gaps (Dzylo has these; we don't)

### 1. Client Portal

Dzylo offers a dedicated branded client app with real-time project progress, photo updates, and one-tap approvals. This is their #1 differentiator for trust and transparency.

- [ ] **Read-only client view** — shareable link (token-gated, no login required) showing project status, milestone progress, and approved quotation
- [ ] **Photo progress feed** — site visit photos visible to client per milestone
- [ ] **One-tap quotation approval** — client can approve/reject a quotation from the link
- [ ] **Payment status visibility** — client sees which milestones are paid/pending

### 2. WhatsApp / Messaging Integration

Dzylo has Meta-verified WhatsApp Business automation for follow-ups and dual chat threads per project (internal + client). Interior design sales in India run entirely on WhatsApp.

- [ ] **WhatsApp follow-up reminders** — send lead follow-up messages via WhatsApp API
- [ ] **Quotation share via WhatsApp** — one-click share of quotation PDF link to client
- [ ] **Payment reminder via WhatsApp** — notify client on milestone due dates
- [ ] **Internal project thread** — team discussion per project (basic notes/comments for now)

### 3. AI Task Generation

Dzylo auto-generates tasks based on project type and scope. We have manual task creation only.

- [ ] **AI task generation on project creation** — based on site visit scope/rooms, auto-create a default task list
- [ ] **Task templates per project type** — (residential 2BHK, 3BHK, commercial, etc.) prefill task list on new project

### 4. Procurement / Purchase Orders

Dzylo has supplier POs, real-time material tracking linked to projects, and price comparison. We have a disconnected vendor directory and inventory that doesn't talk to projects.

- [ ] **Link inventory items to project** — track which materials are allocated per project
- [ ] **Purchase order creation** — generate PO from vendor with line items, quantities, and amounts
- [ ] **Inventory deduction on PO** — reduce stock when PO is marked fulfilled
- [ ] **Vendor price comparison** — show same item priced from multiple vendors side-by-side

### 5. Geo-tagged Site Photos

Dzylo verifies site progress with GPS-stamped photos.

- [ ] **Geo-tag photos on upload** — capture device GPS coordinates when uploading site visit or project photos
- [ ] **Photo timeline per project** — chronological photo feed grouped by milestone/date

---

## 🟡 Feature Gaps Within Existing Modules

### Leads

- [ ] **Bulk actions** — bulk status update, bulk assign, bulk delete
- [ ] **Lead scoring** — auto-score based on property size, source, follow-up recency
- [ ] **Lead source analytics** — breakdown of conversions by source (referral, Instagram, etc.)
- [ ] **Duplicate detection** — warn when phone/email already exists

### Quotation

- [ ] **Per-item margin control** — let user set a markup % per line item (not just overall discount)
- [ ] **Template library** — save a room's items as a reusable template (e.g., "Standard Master Bedroom")
- [ ] **Bulk import from CSV/Excel** — paste items from spreadsheet into quotation
- [ ] **Version bump UI** — button to "Save as new version" with change summary
- [ ] **Client approval link** — shareable link where client approves quotation (feeds into client portal)
- [ ] **Quotation expiry alerts** — notify when a sent quotation is about to expire

### Payments

- [ ] **Payment receipt generation** — PDF receipt with org branding for each recorded payment
- [ ] **Payment reminder automation** — scheduled WhatsApp/email when milestone is due
- [ ] **Partial payment support** — record partial amounts against a milestone
- [ ] **Overdue milestone alerts** — dashboard badge when payment milestone is past due date

### Projects

- [ ] **Project timeline view** — Gantt-style or phase timeline (Planning → Execution → Handover)
- [ ] **Project notes/description** — free-text field for internal notes per project
- [ ] **Resource allocation** — assign team members to tasks/phases
- [ ] **Project completion checklist** — standard handover checklist before marking COMPLETED

### Finance

- [ ] **Opening balance configuration** — currently hardcoded at ₹1,55,000; make it configurable per month
- [ ] **Budget targets per project** — set expected cost and track actuals vs. budget
- [ ] **P&L per project** — dedicated project-level profit and loss summary
- [ ] **Export to Excel/CSV** — monthly transaction export for accountant

### Inventory

- [ ] **Stock movement log** — audit trail of every addition/deduction with reason
- [ ] **Reorder alerts** — notify when stock drops below minStockLevel
- [ ] **Link to project** — show which project consumed which inventory items
- [ ] **Supplier link per item** — which vendor supplies this item

### Vendors

- [ ] **Vendor performance rating** — star rating + notes after each procurement
- [ ] **Vendor catalog** — list of products/materials each vendor supplies with their prices
- [ ] **Payment terms** — net-30, advance, etc. per vendor
- [ ] **Vendor communication log** — record calls/emails per vendor

### Tasks

- [ ] **Task assignment with owner visibility** — show assignee avatar/name on task card
- [ ] **Recurring tasks** — weekly/monthly recurring task templates
- [ ] **Time estimate vs. actual** — track budgeted vs. spent hours
- [ ] **Add subtask from Kanban card** — inline subtask add without opening full detail

### Organization / Settings

- [ ] **Logo file upload** — currently accepts URL only; allow direct S3 upload
- [ ] **Multiple team members / roles** — invite team members, assign roles (ADMIN / OPERATIONS)
- [ ] **Notification preferences** — configure which events trigger WhatsApp/email alerts

### Site Visit

- [ ] **Floor plan upload & annotation** — upload a floor plan image, annotate rooms
- [ ] **Per-room photo attachment** — attach photos directly to a measurement entry
- [ ] **Measurement verification workflow** — mark measurements as "verified by supervisor"

---

## 🟢 Already Done (Competitive Strengths to Maintain)

- [x] Full lead CRM with call log, follow-ups, status workflow
- [x] Project dashboard with live stats (progress %, profit, days active)
- [x] Section + room-based quotation builder with per-item dimensions
- [x] Dual quotation PDF view (client vs. vendor pricing)
- [x] Milestone-based payment tracking
- [x] Kanban task board with priority indicators
- [x] Finance module with monthly P&L
- [x] Inventory stock tracking with low-stock alerts
- [x] Organization settings with dynamic payment milestones, branding, T&C
- [x] Tenant isolation with AWS Cognito + org-scoped DynamoDB queries
- [x] Dark theme, responsive (mobile + desktop), accent color customization

---

## 🏗️ Pre-existing Technical Roadmap

### S3 Imaging Pipeline

- [ ] **Multi-part S3 uploads** for site visit photos (presigned URL generation)
- [ ] **Per-room document binding** — attach blueprints/photos to individual `measurements[]` entries

### Bug Fixes (from CLAUDE.md)

- [ ] **Dashboard stats hardcoded** — replace with live API calls _(now done — see completed above)_
- [ ] **`quotationSchema` vs `Quotation` type mismatch** — schema uses flat `lineItems[]`, type uses `sections[]`
- [ ] **Task auto-creation stores wrong GSI1PK** — lead tasks use `PK=TASK#<id>` instead of correct entity PK
- [ ] **Projects GET uses GSI2** — projects without correct `supervisorId` won't appear in list
