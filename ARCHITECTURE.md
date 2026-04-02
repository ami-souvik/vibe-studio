# Interior Design SaaS MVP - Architecture & Design Document

## Phase 1: High-Level Architecture & Folder Structure

### Technology Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: AWS DynamoDB (Single-Table Design)
- **State Management**: React Server Components + Server Actions (no Redux/Zustand needed for MVP)
- **Validation**: Zod
- **Icons**: Lucide React

### Folder Structure

We will use a feature-based structure for better scalability.

```
/app
  /(auth)              # Authentication routes (login, logout)
  /(dashboard)         # Protected dashboard routes
    /leads
    /projects
    /quotations
    /vendors
  /api                 # API routes (if needed, mostly using Server Actions)
  globals.css
  layout.tsx
  page.tsx             # Marketing / Landing page

/components
  /ui                  # Reusable UI primitives (Button, Input, Card)
  /leads               # Lead-specific components
  /projects            # Project-specific components
  /quotations          # Quotation-specific components
  /vendors             # Vendor-specific components
  /shared              # Shared components (Sidebar, Header)

/lib
  /actions             # Server Actions (mutations)
  /db                  # DynamoDB client and configuration
  /types               # TypeScript interfaces
  /utils               # Helper functions
  /validations         # Zod schemas

/services              # Business logic & Database interaction layer (DAL)
  lead-service.ts
  project-service.ts
  quotation-service.ts
  vendor-service.ts
```

---

## Phase 2: DynamoDB Single-Table Design

### Table Configuration

- **Partition Key (PK)**: `PK` (String)
- **Sort Key (SK)**: `SK` (String)
- **GSI1**: `GSI1PK` (PK), `GSI1SK` (SK) - For flexible querying (e.g., status, type)
- **GSI2**: `GSI2PK` (PK), `GSI2SK` (SK) - For temporal queries (e.g., standard listing by date)

### Entity Patterns

| Entity            | PK                    | SK                  | GSI1PK              | GSI1SK                | Notes                     |
| ----------------- | --------------------- | ------------------- | ------------------- | --------------------- | ------------------------- |
| **User**          | `USER#{email}`        | `PROFILE`           | `ROLE#{role}`       | `USER#{email}`        | Admin/Ops roles           |
| **Lead**          | `LEAD#{id}`           | `META`              | `STATUS#{status}`   | `CREATED#{timestamp}` | Leads by status           |
| **Project**       | `PROJECT#{id}`        | `META`              | `STATUS#{status}`   | `CREATED#{timestamp}` | Primary project record    |
| **Project**       | `LEAD#{leadId}`       | `PROJECT_REF`       | -                   | -                     | Link back to Lead         |
| **Quotation**     | `PROJECT#{projectId}` | `QUOTE#{id}`        | `STATUS#{status}`   | `CREATED#{timestamp}` | Quotes under a project    |
| **Vendor**        | `VENDOR#{id}`         | `PROFILE`           | `TYPE#{type}`       | `CITY#{city}`         | Find vendors by type/city |
| **ProjectVendor** | `PROJECT#{projectId}` | `VENDOR#{vendorId}` | `VENDOR#{vendorId}` | `PROJECT#{projectId}` | Many-to-many relation     |

---

## Phase 3: Core Data Models

### Types (Simplified)

```typescript
type Role = "ADMIN" | "OPERATIONS";

interface User {
  id: string;
  email: string;
  role: Role;
  name: string;
}

type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CONVERTED" | "LOST";

interface Lead {
  id: string;
  name: string;
  phone: string;
  city: string;
  budgetRange: string;
  propertyType: string;
  source: "WEBSITE" | "WHATSAPP" | "PHONE";
  status: LeadStatus;
  createdAt: string;
}

type ProjectStatus = "LEAD" | "QUOTATION" | "CONFIRMED" | "EXECUTION" | "COMPLETED" | "DROPPED";

interface Project {
  id: string;
  leadId: string; // reference to original lead
  name: string; // e.g., "Sharma Residence"
  clientName: string;
  budget: number;
  status: ProjectStatus;
  createdAt: string;
}

interface Quotation {
  id: string;
  projectId: string;
  version: number;
  type: "CUSTOMER" | "VENDOR";
  lineItems: LineItem[];
  totalAmount: number;
  status: "DRAFT" | "SENT" | "APPROVED" | "REJECTED";
  createdAt: string;
}

interface Vendor {
  id: string;
  name: string;
  type: "CONTRACTOR" | "DESIGNER" | "CARPENTER" | "ELECTRICIAN";
  city: string;
  services: string[];
}
```

---

## Phase 4: API / Server Action Design

We use **Server Actions** for all mutations and **Server Components** for data fetching.

### naming_convention

`[entity]-[action]`

### Core Actions

- `createLead(data: CreateLeadSchema): Promise<Result<Lead>>`
- `updateLeadStatus(id: string, status: LeadStatus): Promise<Result<void>>`
- `convertLeadToProject(leadId: string): Promise<Result<Project>>`
- `createQuotation(projectId: string, type: QuoteType, data: QuoteData): Promise<Result<Quotation>>`
- `updateQuotationStatus(id: string, status: QuoteStatus): Promise<Result<void>>`
- `assignVendorToProject(projectId: string, vendorId: string): Promise<Result<void>>`

### Validation

All inputs validated using **Zod** schemas in `/lib/validations`.

---

## Phase 5: Key UI Screens (MVP)

1. **Dashboard**
   - Summary cards (Total Leads, Active Projects, Pending Quotes).
   - Recent activity list.

2. **Lead Management**
   - List view with filters (Status, Source).
   - "Add Lead" modal/drawer.
   - Lead Detail view with "Convert to Project" button.

3. **Project Board**
   - Kanban or List view of projects by status.
   - Project Detail: Tabs for "Overview", "Quotations", "Vendors", "Financials".

4. **Quotation Editor**
   - Dynamic form to add line items.
   - Toggle between "Customer" and "Vendor" views.
   - Version history sidebar.

5. **Vendor Directory**
   - Searchable list of vendors.
   - Add/Edit Vendor profiles.

---

## Phase 6: Example Code Snippets

### 1. DynamoDB Client (`lib/db/client.ts`)

```typescript
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export const db = DynamoDBDocumentClient.from(client);
```

### 2. Zod Schema (`lib/validations/lead.ts`)

```typescript
import { z } from "zod";

export const CreateLeadSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  city: z.string().min(1, "City is required"),
  budgetRange: z.string().optional(),
  propertyType: z.string().optional(),
  source: z.enum(["WEBSITE", "WHATSAPP", "PHONE"]),
});
```

### 3. Server Action (`lib/actions/lead-actions.ts`)

```typescript
"use server";

import { CreateLeadSchema } from "@/lib/validations/lead";
import { db } from "@/lib/db/client";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from "uuid";

export async function createLead(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validated = CreateLeadSchema.safeParse(rawData);

  if (!validated.success) {
    return { error: validated.error.flatten() };
  }

  const id = uuidv4();
  const timestamp = new Date().toISOString();

  await db.send(
    new PutCommand({
      TableName: process.env.DYNAMODB_TABLE_NAME,
      Item: {
        PK: `LEAD#${id}`,
        SK: "META",
        GSI1PK: `STATUS#NEW`,
        GSI1SK: `CREATED#${timestamp}`,
        id,
        ...validated.data,
        status: "NEW",
        createdAt: timestamp,
        updatedAt: timestamp,
      },
    })
  );

  revalidatePath("/leads");
  return { success: true };
}
```
