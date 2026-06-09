# CLAUDE.md — Atelier Operating System (AOS)

## Project Identity

**Atelier Operating System (AOS)** is a SaaS platform for interior design businesses. It replaces
fragmented tools (Excel, WhatsApp, paper-based workflows) with a unified system covering the full
client lifecycle: Lead → Site Visit → Quotation → Project → Payments.

Target users: Interior design studios with a small ops team (1-5 people) managing 10-50 active
projects.

---

## Tech Stack

| Layer          | Technology                                    |
| -------------- | --------------------------------------------- |
| Framework      | Next.js 15+ (App Router), React 19            |
| Language       | TypeScript 5 (strict mode)                    |
| Styling        | TailwindCSS 4, PostCSS                        |
| Database       | AWS DynamoDB (single-table: `VibeStudioCore`) |
| Auth           | AWS Cognito + NextAuth.js 4                   |
| File Storage   | AWS S3 (presigned URLs for uploads)           |
| AI Agent       | OpenAI GPT-4o (via `/api/chat`)               |
| PDF Generation | jspdf, react-pdf                              |
| Canvas         | Konva / react-konva (floor plan editor)       |
| Deployment     | Vercel (frontend), AWS (infra)                |
| Monorepo       | npm workspaces (`packages/shared`)            |

---

## Monorepo Structure

```
vibe-studio/
├── app/                        # Next.js App Router (main application)
│   ├── (auth)/                 # Login / logout routes
│   ├── (dashboard)/            # All protected pages
│   │   ├── page.tsx            # Dashboard home (hardcoded stats — not live)
│   │   ├── leads/              # CRM: lead list + detail
│   │   ├── projects/           # Project list, detail, new
│   │   ├── site-visit/         # Site survey form + detail
│   │   ├── quotation/          # Quotation list, editor, new
│   │   ├── payments/           # Payment tracking
│   │   ├── tasks/              # Global task view
│   │   ├── vendors/            # Vendor directory
│   │   ├── finance/            # Transactions / P&L
│   │   ├── inventory/          # Inventory management
│   │   ├── master-list/        # Pricing catalog editor
│   │   ├── organization/       # Org settings (stub)
│   │   └── tools/              # AI tools / agent chat
│   └── api/                    # API route handlers
│       ├── chat/               # AI agent (OpenAI GPT-4o)
│       ├── leads/[id]/         # Lead CRUD
│       ├── projects/[id]/      # Project CRUD
│       ├── quotation/[id]/     # Quotation CRUD
│       ├── site-visit/[id]/    # Site visit CRUD
│       ├── tasks/[id]/         # Task CRUD
│       ├── payments/[id]/      # Payment CRUD
│       ├── vendors/[id]/       # Vendor CRUD
│       ├── inventory/[id]/     # Inventory CRUD
│       ├── transactions/[id]/  # Finance transactions
│       ├── upload/             # S3 presigned URL generation
│       ├── call-logs/          # Lead call log entries
│       └── prices/ presets/    # Catalog data APIs
├── components/                  # React components (feature-scoped)
│   ├── ui/                     # Local UI primitives (table, dialog, etc.)
│   ├── dashboard/              # Layout helpers (sidebar, page-header, etc.)
│   ├── layout/                 # EmptyTable, shared layout pieces
│   ├── leads/                  # LeadDialog, RejectLeadDialog, etc.
│   ├── projects/               # ProjectDialog, DeleteProjectDialog
│   ├── quotation/ quotations/  # QuotationDocument, QuotationPreviewDialog
│   ├── site-visit/             # SiteVisitForm
│   ├── tasks/                  # TaskDialog, TaskDocumentsDialog
│   ├── vendors/                # VendorDialog
│   ├── finance/                # TransactionDialog
│   ├── documents/              # DocumentSection
│   ├── shared/                 # task-list (cross-module shared)
│   ├── agentic-chat.tsx        # AI chat UI overlay
│   ├── settings-dialog.tsx     # App settings
│   ├── theme-provider.tsx      # next-themes wrapper
│   └── accent-provider.tsx     # Dynamic accent color
├── lib/                        # Core utilities and business logic
│   ├── agent/                  # AI agent tool definitions + implementations
│   │   ├── tool-schemas.ts     # OpenAI function schemas
│   │   └── tools.ts            # Tool execution logic
│   ├── auth/auth-options.ts    # NextAuth configuration (AWS Cognito)
│   ├── db/client.ts            # DynamoDB DocumentClient + table name
│   ├── types/index.ts          # All TypeScript types (source of truth)
│   ├── validations/index.ts    # Zod schemas for all entities
│   ├── catalog.ts              # Master pricing catalog data
│   ├── prices.ts               # Price calculation helpers
│   ├── quotation-utils.ts      # Quotation generation / PDF helpers
│   ├── s3.ts                   # S3 presigned URL utilities
│   └── utils.ts                # cn() Tailwind class merger
├── context/AuthContext.tsx      # Auth context (NextAuth session wrapper)
├── types/index.ts               # Re-exports from lib/types
├── packages/shared/             # Shared npm workspace package
│   └── src/
│       ├── components/         # PageLayout, Button, Card, Table, etc.
│       ├── core/               # DynamoDB, S3, OpenAI, logger, security
│       ├── lib/                # Utilities
│       ├── styles/             # Shared CSS
│       ├── index.ts            # Package entry point
│       └── types.ts            # Shared types
├── docs/
│   ├── schema.md               # DynamoDB key pattern reference
│   ├── TODO.md                 # Active development roadmap
│   └── extension_plan.md      # Phased expansion plan (phases 1–6)
├── scripts/create-indexes.js   # DynamoDB GSI setup script
└── public/                     # Fonts, static images, sample data
```

---

## DynamoDB Schema (Single Table: `VibeStudioCore`)

### Key Patterns

| Entity     | PK                            | SK                  | GSI1PK          | GSI1SK                 | GSI2PK          | GSI2SK             |
| ---------- | ----------------------------- | ------------------- | --------------- | ---------------------- | --------------- | ------------------ |
| User       | `USER#<id>`                   | `PROFILE#<id>`      | `ROLE#<role>`   | `USER#<id>`            | —               | —                  |
| Lead       | `LEAD#<id>`                   | `METADATA#<id>`     | `LEAD`          | `<id>`                 | `USER#<userId>` | `LEAD#<status>`    |
| Project    | `PROJECT#<id>`                | `METADATA#<id>`     | `DOCUMENT`      | `<status>#<createdAt>` | `USER#<supId>`  | `PROJECT#<status>` |
| Site Visit | `LEAD#<id>` or `PROJECT#<id>` | `SITEVISIT#<id>`    | `SITEVISIT`     | `<id>`                 | —               | —                  |
| Quotation  | `PROJECT#<id>`                | `QUOTATION#<qId>`   | —               | —                      | —               | —                  |
| Task       | `PROJECT#<id>` or `LEAD#<id>` | `TASK#<tId>`        | `USER#<userId>` | `TASK#<status>#<date>` | —               | —                  |
| Payment    | `PROJECT#<id>`                | `PAYMENT#<pId>`     | —               | —                      | —               | —                  |
| Message    | `USER#<email>`                | `MESSAGE#<ts>#<id>` | —               | —                      | —               | —                  |

### GSIs

- **GSI1**: `GSI1PK` (PK) + `GSI1SK` (SK) — query by entity type, status, or lookup key
- **GSI2**: `GSI2PK` (PK) + `GSI2SK` (SK) — query by assigned user + entity type/status

---

## Core Data Model (lib/types/index.ts)

Key types to know:

- `Lead` — `status: "new" | "contacted" | "qualified" | "converted" | "rejected"`
- `Project` — `status: "LEAD" | "QUOTATION" | "CONFIRMED" | "EXECUTION" | "COMPLETED" | "DROPPED"`
- `Quotation` — `sections: QuoteSection[]` (each section has `items: QuoteItem[]`)
- `QuoteItem` — `unitPrice`, `quantity`, `length?`, `width?`, `total`
- `SiteVisit` — complex: `measurements[]`, `preferences`, `media[]`, `documents[]`
- `Task` — `entityType: "lead" | "project"`, `subtasks[]`, `documents[]`
- `TemplateConfig` — org branding: company name, logo, T&C, header/footer text
- `FloorPlan` — `rooms: RoomData[]`, `components: ComponentData[]` (for Konva canvas)

**Note:** `Lead.status` uses lowercase values (`new`, `contacted`) while `Project.status` uses
uppercase (`EXECUTION`, `COMPLETED`). This inconsistency exists across validations and types.

---

## Validation Schemas (lib/validations/index.ts)

All API inputs are validated with Zod. Key schemas:

- `leadSchema` — phone, email, source, status, property fields, documents
- `siteVisitSchema` — propertyInfo, measurements (complex nested), preferences, media
- `projectSchema` — name, leadId, siteVisitId, status, supervisorId
- `quotationSchema` — projectId, version, lineItems (room/item/material/cost flat array)
- `taskSchema` — entityType, entityId, title, dueDate, subtasks
- `vendorSchema` — name, contactPerson, phone, category, GST
- `inventorySchema` — name, category, unit, stockLevel, unitPrice
- `transactionSchema` — type, category, subCategory, amount, date

**Note:** `quotationSchema` uses a flat `lineItems[]` but `Quotation` type uses `sections[]`.
These are out of sync and may cause runtime errors in quotation creation.

---

## Coding Standards

Defined in `GEMINI.md`:

- **Prettier**: 100-char width, 2-space indent, double quotes, semicolons, ES5 trailing commas
- **ESLint**: `next/core-web-vitals`, no `any`, no unused vars, no console logs in prod
- **Components**: Functional only, PascalCase, small and reusable
- **Imports**: Use `shared` alias for shared package, `@/` for root-relative

---

## Design System

### Color Tokens

| Token               | Value                    | Usage                                       |
| ------------------- | ------------------------ | ------------------------------------------- |
| `--color-bg`        | `#000000`                | Page and layout backgrounds                 |
| `--color-surface`   | `#0d0d0d` / `#1A1D2B`    | Cards, panels, table rows                   |
| `--color-surface-2` | `#212436`                | Hover states, active rows                   |
| `--color-border`    | `rgba(255,255,255,0.12)` | All borders and dividers                    |
| `--color-text`      | `#F0F2FA`                | Primary text                                |
| `--color-muted`     | `rgba(255,255,255,0.5)`  | Secondary / descriptive text                |
| `--color-faint`     | `rgba(255,255,255,0.2)`  | Placeholder text, disabled                  |
| `--accent-default`  | `#F05722`                | Primary CTA, active indicators, accent dots |
| `--accent-hover`    | `rgba(240,87,34,0.15)`   | Accent tinted backgrounds                   |

### Typography

- **Font**: Geist Sans (system-ui fallback)
- **Display headings**: `font-black tracking-[-0.02em] leading-[1.0]`, size via `clamp()`
- **Section labels**: `text-[10px] font-black uppercase tracking-[0.3em]` in accent color
- **Body**: `text-sm` or `text-base`, `leading-relaxed`, muted color
- **Table headers**: `text-[10px] font-bold uppercase tracking-widest text-[#9498B8]`

### Layout (Dashboard app)

- **Sidebar**: Fixed `260px`, `bg-[#12141F]` background, `bg-[#212436]` active state, `border-r border-[rgba(255,255,255,0.07)]`
- **Page bg**: `bg-[#0D0F1A]`
- **Card surface**: `bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl`
- **Card hover**: `hover:border-[#363A52]`
- **Main inner card**: `m-6 p-8 md:p-10`
- **Page header gap**: `mb-6`

### Components

- **Primary button**: `bg-[#F05722] text-white font-black uppercase tracking-[0.15em]` (no border-radius — sharp edges on landing; `rounded-xl` inside dashboard)
- **Ghost button**: `border border-[rgba(255,255,255,0.12)] text-white hover:bg-white hover:text-black`
- **Status badge variants**: `green`, `red`, `yellow`, `blue`, `purple`, `zinc` — always dark tinted bg with matching text
- **Active nav item**: `bg-[#212436] text-[#F0F2FA]` with `border-l-2 border-[#F05722]`

### Landing page vs. Dashboard

- Landing page (`app/page.tsx`): pure black `#000`, sharp corners, editorial typography, no border-radius on CTAs
- Dashboard (`app/(dashboard)/`): dark navy `#0D0F1A` bg, `rounded-2xl` cards, same color tokens above

### Do not use

- `bg-white`, `bg-slate-*`, `bg-zinc-100`, or any light surface color anywhere in the app
- `text-gray-*` — use `text-[#9498B8]` or `rgba(255,255,255,0.5)` instead
- Purple accent `#7C6AF7` — replaced by orange `#F05722`

---

## Authentication & Tenant Isolation

- **Provider**: AWS Cognito via NextAuth.js
- **Session**: Server-side, all dashboard routes require valid session
- **Role check**: `session.user.id` is used as `userId` / GSI2 owner for data scoping
- **Roles**: `ADMIN` | `OPERATIONS` (defined in types; admin-only routes enforce it)
- **Tenant isolation**: `lib/auth/tenant.ts` — `getSessionWithOrg()` extracts `orgId` from
  `custom:org_id` (falls back to slugified `custom:org_name`). Throws 401/403 if missing.
- **GSI1PK scoping**: All entity-type GSI1 keys are prefixed `ORG#<orgId>#ENTITY_TYPE`
  (e.g. `ORG#acme#LEAD`). Cross-org leakage at the query level is impossible.
- **orgId stored on all items**: Every write sets `orgId` attribute. PK-based child queries
  (tasks/payments/quotations by projectId) use `FilterExpression: orgId = :orgId` for
  defense-in-depth. Singleton GET/PUT/DELETE routes verify `orgId` ownership and return 403.

---

## AI Agent

- **Endpoint**: `POST /api/chat` — accepts `{ content: string }`
- **Model**: OpenAI GPT-4o
- **Tool**: `create_quotation` — creates a quotation from natural language
- **Context**: Last 10 leads and projects are injected into the system prompt
- **History**: Stored in DynamoDB under `USER#<email>` / `MESSAGE#<ts>#<id>`
- **Tools file**: `lib/agent/tools.ts` — currently only `create_quotation`

---

## Environment Variables

```
# Required
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
DYNAMODB_TABLE_NAME=VibeStudioCore
NEXTAUTH_SECRET=
NEXTAUTH_URL=

# Cognito
NEXT_PUBLIC_COGNITO_USER_POOL_ID=
NEXT_PUBLIC_COGNITO_CLIENT_ID=

# Google AI (for Atelier Assistant — Gemma)
GOOGLE_AI_API_KEY=

# S3
AWS_S3_BUCKET_NAME=
```

---

## Development Commands

```bash
npm install          # Install all workspace dependencies
npm run dev          # Start Next.js dev server (port 3000)
npm run build        # Production build
npm run lint         # ESLint check
npm run lint:fix     # ESLint auto-fix
npm run format       # Prettier format all files
```

To build the shared package (after changes):

```bash
cd packages/shared && npm run build
```

---

## Active Roadmap (docs/TODO.md)

1. **S3 Imaging Pipeline** — presigned multi-part uploads for site visit photos
2. **Per-room Document Binding** — attach blueprints/photos to individual `measurements[]` entries
3. **Organization Configuration Engine** — `Organization Settings` page with agreement templates,
   T&C, design standards that auto-inject into quotations and execution docs

---

## Known Issues & Gaps

### Critical Bugs

- **Dashboard stats are hardcoded** — the dashboard shows static numbers (12 projects, ₹4.2L, etc.)
  not fetched from the database. Needs live API calls.
- **`quotationSchema` vs `Quotation` type mismatch** — schema uses flat `lineItems[]`, type uses
  `sections[]`. The quotation API and AI agent tool may silently misformat data.
- **Projects GET uses GSI2 (user-scoped)** — fetches only projects where `GSI2PK = USER#<userId>`.
  If `supervisorId` is not set correctly on creation, projects will not appear in the list.
- **Task auto-creation stores wrong GSI1PK** — lead tasks use `PK=TASK#<id>`, not
  `PK=PROJECT#<id>` / `PK=LEAD#<id>`, so tasks are disconnected from their entity.

### Flow Gaps

- **Lead → Project conversion** — the "Convert to Project" flow exists in `app/api/projects` but
  the UI trigger in `/leads/[id]` needs verification.
- **Site Visit → Project linkage** — `siteVisitId` is optional in projectSchema; the site visit
  `projectId` back-link update only happens if `siteVisitId` is passed.
- **Quotation versions** — `version` field exists in the type but no UI increments it; every
  quotation edit creates a new document without version bumping logic.
- **Organization settings page** is a stub with no implementation.
- **Payment milestones** are hardcoded to `"10%" | "30%" | "20%"` in validation — not configurable.

### Missing Features

- No role-based access control enforcement (ADMIN vs OPERATIONS routes are identical)
- No real-time notifications or push alerts
- No email/WhatsApp integration for follow-ups
- Inventory and Finance modules exist but have no connection to Projects or Quotations
- `FloorPlan` type exists (with Konva dependency) but no floor plan editor page/route exists
- No search across all entities (only per-module search)

---

## Packages / Shared Package Notes

The `packages/shared` package exports UI components (`PageLayout`, `Button`, `Card`, etc.) and
backend core utilities. Import as:

```ts
import { PageLayout, Button } from "shared";
import { db } from "shared/core"; // or use @/lib/db/client directly
```

The shared package must be built (`npm run build` in `packages/shared`) before changes are visible
in the main app. The `tsconfig.json` path alias `shared → ./packages/shared/src` means dev mode
resolves directly from source without a build step.
