# AWS Cognito & DynamoDB to Better Auth & Supabase Migration Guide

This document provides a comprehensive, step-by-step blueprint for migrating **Atelier Operating System (AOS)** from **AWS Cognito + AWS DynamoDB** to **Better Auth + Supabase (PostgreSQL)**.

---

## 📌 Architecture Overview

| Component            | Legacy Architecture                                    | New Architecture                                                    |
| :------------------- | :----------------------------------------------------- | :------------------------------------------------------------------ |
| **Authentication**   | AWS Cognito + NextAuth.js 4 (SRP / USER_PASSWORD_AUTH) | **Better Auth** with PostgreSQL adapter & username plugin           |
| **Credentials**      | Username + Password via Cognito User Pool              | **Username + Password** via Better Auth `user` and `account` tables |
| **Database**         | AWS DynamoDB (Single-table: `VibeStudioCore`)          | **Supabase PostgreSQL** (Relational tables + Foreign Keys)          |
| **Tenant Isolation** | Composite GSI keys (`ORG#<orgId>#<TYPE>`)              | Explicit `org_id` column indexed across all relational tables       |
| **Data Access**      | `@aws-sdk/lib-dynamodb` Put/Get/Query commands         | `@supabase/supabase-js` Query Builder + PostgreSQL pooling          |
| **Media Storage**    | AWS S3 (Presigned URLs)                                | AWS S3 (Unchanged, compatible with Supabase Storage if desired)     |

---

## 📋 Table of Contents

1. [Prerequisites & Environment Variables](#1-prerequisites--environment-variables)
2. [Step 1: Set Up Supabase Project](#step-1-set-up-supabase-project)
3. [Step 2: Deploy the Database Schema](#step-2-deploy-the-database-schema)
4. [Step 3: Configure Better Auth](#step-3-configure-better-auth)
5. [Step 4: Execute DynamoDB to Supabase Data Migration](#step-4-execute-dynamodb-to-supabase-data-migration)
6. [Step 5: User Account & Password Cutover Strategy](#step-5-user-account--password-cutover-strategy)
7. [Step 6: Verification & Testing Checklist](#step-6-verification--testing-checklist)
8. [Step 7: Production Cutover & AWS Decommissioning](#step-7-production-cutover--aws-decommissioning)

---

## 1. Prerequisites & Environment Variables

Copy `.env.example` to `.env.local` (or update your deployment environment variables):

```bash
cp .env.example .env.local
```

Ensure the following variables are configured in `.env.local`:

```ini
# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3892
PORT=3892

# Supabase Credentials
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-public-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-secret-key>

# Direct / Pooled PostgreSQL Connection URL (Used by Better Auth)
DATABASE_URL=postgresql://postgres.<your-project-ref>:<db-password>@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true

# Better Auth Secret (Generate via `openssl rand -hex 32`)
BETTER_AUTH_SECRET=9f8c6b2401f879d7bc34190c1e0b5f1a2380f3e61899e4b7c891a2e4d5678901
BETTER_AUTH_URL=http://localhost:3892
DEFAULT_ORG_ID=default_org

# Google AI (For Atelier Assistant)
GOOGLE_AI_API_KEY=<your-gemini-key>

# AWS Credentials (Required for S3 and during DynamoDB data extraction)
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=<your-aws-access-key>
AWS_SECRET_ACCESS_KEY=<your-aws-secret-key>
DYNAMODB_TABLE_NAME=VibeStudioCore
MIGRATION_TEMP_PASSWORD=StudioWelcome2026!
```

---

## Step 1: Set Up Supabase Project

1. Navigate to [Supabase Dashboard](https://supabase.com/dashboard) and create a new project.
2. Choose your preferred region (e.g., `ap-south-1 Mumbai` to match your existing AWS infrastructure).
3. Save your database password securely.
4. Under **Project Settings -> API**:
   - Copy **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **anon public** API key -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Copy **service_role secret** key -> `SUPABASE_SERVICE_ROLE_KEY`
5. Under **Project Settings -> Database -> Connection string**:
   - Select **URI** or **Connection Pooling (Transaction)** mode
   - Copy the string -> `DATABASE_URL`

---

## Step 2: Deploy the Database Schema

The project includes an optimized, production-ready PostgreSQL schema in [supabase/schema.sql](file:///Users/macbookair/Documents/vibe-studio/supabase/schema.sql).

### Method A: Via Supabase SQL Editor (Recommended)

1. In your Supabase Dashboard, click **SQL Editor** in the left menu.
2. Click **New query**.
3. Paste the contents of `supabase/schema.sql`.
4. Click **Run** (or `Cmd+Enter`).
5. Confirm all 18 tables are created under **Database -> Tables**.

### Method B: Via Supabase CLI / psql

```bash
psql "$DATABASE_URL" -f supabase/schema.sql
```

The schema creates:

- **Better Auth Tables**: `"user"`, `"session"`, `"account"`, `"verification"` with `username`, `role`, and `org_id` extensions.
- **Relational Domain Tables**: `leads`, `projects`, `site_visits`, `quotations`, `tasks`, `payments`, `vendors`, `inventory`, `transactions`, `call_logs`, `organization_settings`, `prices`, `presets`, `chat_sessions`, `chat_messages`, `tool_prefs`, `usage_logs`.
- **Targeted Indexes**: On `org_id`, `status`, `assigned_to`, `created_at` for high-throughput dashboard queries.

---

## Step 3: Configure Better Auth

Better Auth has been configured with the `username()` plugin and custom fields matching your exact architecture:

- **Server Config**: [lib/auth/auth.ts](file:///Users/macbookair/Documents/vibe-studio/lib/auth/auth.ts)
- **Client Client**: [lib/auth/auth-client.ts](file:///Users/macbookair/Documents/vibe-studio/lib/auth/auth-client.ts)
- **API Handler**: [app/api/auth/[...all]/route.ts](file:///Users/macbookair/Documents/vibe-studio/app/api/auth/[...all]/route.ts)
- **Session Resolution**: [lib/auth/tenant.ts](file:///Users/macbookair/Documents/vibe-studio/lib/auth/tenant.ts)
- **Middleware**: [proxy.ts](file:///Users/macbookair/Documents/vibe-studio/proxy.ts)

### How Authentication Works:

1. Users sign in using **Username & Password** via `authClient.signIn.username({ username, password })`.
2. Better Auth securely verifies the argon2/scrypt/hash password in the `"account"` table.
3. Upon success, Better Auth issues a secure, HTTP-only session cookie (`better-auth.session_token`).
4. Next.js App Router server components and API routes read the session via `auth.api.getSession({ headers: await headers() })`.

---

## Step 4: Execute DynamoDB to Supabase Data Migration

The automated data migration tool in [scripts/migrate-dynamo-to-supabase.ts](file:///Users/macbookair/Documents/vibe-studio/scripts/migrate-dynamo-to-supabase.ts) scans your single-table DynamoDB database, parses all entity types, and batch-upserts them into Supabase.

### 4.1 Run a Dry-Run (Preview only, no writes)

```bash
npm run migrate:data:dry
```

This inspects DynamoDB records and outputs a table showing exactly how many records of each entity type were discovered:

```
┌─────────────────────────┬────────┐
│ Entity                  │ Count  │
├─────────────────────────┼────────┤
│ Users (Better Auth)     │ 4      │
│ Leads                   │ 42     │
│ Projects                │ 16     │
│ Site Visits             │ 12     │
│ Quotations              │ 28     │
│ Tasks                   │ 85     │
│ Payments                │ 34     │
│ Vendors                 │ 19     │
│ Inventory               │ 52     │
│ Transactions            │ 76     │
│ Call Logs               │ 63     │
│ Org Settings            │ 1      │
│ Prices                  │ 3      │
│ Presets                 │ 1      │
│ Chat Sessions           │ 8      │
│ Chat Messages           │ 94     │
└─────────────────────────┴────────┘
```

### 4.2 Run the Live Migration

```bash
npm run migrate:data
```

The script will:

1. Scan DynamoDB records with pagination.
2. Transform composite DynamoDB items into relational records.
3. Pre-create Better Auth credentials with `MIGRATION_TEMP_PASSWORD`.
4. Batch-upsert (100 records per chunk) into Supabase.
5. Provide live progress and error reporting.

---

## Step 5: User Account & Password Cutover Strategy

AWS Cognito does **not** allow exporting user passwords in plaintext because they are protected with salted SHA-256 + SRP secrets.

To provide a seamless transition for your team:

### Option A: Pre-seeded Temporary Password (Default)

1. The migration script seeds all users with the temporary password specified in `MIGRATION_TEMP_PASSWORD` (default: `StudioWelcome2026!`).
2. Share this temporary password with your team members along with their existing usernames.
3. Users log in at `/login` and can change their password or update their profile.

### Option B: Self-Service Password Reset

1. Users visit `/forgot-password`.
2. They enter their username.
3. A 6-digit verification code is generated (and stored in the Supabase `"verification"` table).
4. The user enters the code on `/reset-password` and creates their new permanent password.

---

## Step 6: Verification & Testing Checklist

Once data migration completes, perform this verification checklist:

### 1. Authentication

- [ ] Visit `/login`
- [ ] Sign in with a migrated username and temporary password
- [ ] Verify you are redirected to the dashboard `/`
- [ ] Verify user initial and role appear in the sidebar footer
- [ ] Click "Sign out" and verify redirection back to `/login`

### 2. CRM & Leads

- [ ] Visit `/leads`
- [ ] Confirm all migrated leads are displayed with correct status pills
- [ ] Test status filtering (New, Contacted, Qualified, Converted)
- [ ] Add a new lead and verify it appears immediately in the table

### 3. Projects & Quotations

- [ ] Visit `/projects`
- [ ] Confirm active and completed projects are loaded
- [ ] Visit `/quotation` and view a quotation detail page `/quotation/[id]`
- [ ] Check quotation PDF preview rendering

### 4. Operations & Finance

- [ ] Visit `/tasks` and verify open tasks
- [ ] Visit `/payments` and check milestone records
- [ ] Visit `/vendors` and `/inventory`
- [ ] Visit `/finance` (Admin role verification)

### 5. Atelier AI Assistant

- [ ] Click the AI Assistant icon in the sidebar or open `/assistant`
- [ ] Ask: _"Summarize my active projects"_
- [ ] Test quotation generation tool: _"Create a quotation for a 2BHK renovation for lead Sharma"_
- [ ] Check session history persistence across page reloads

---

## Step 7: Production Cutover & AWS Decommissioning

### Pre-Cutover (Maintenance Window)

1. Schedule a 30-minute maintenance window for your team.
2. Announce the cutover to active users.
3. Run the live migration script one final time to catch any delta changes created in DynamoDB:
   ```bash
   npm run migrate:data
   ```

### Production Deployment

1. Set the Supabase and Better Auth environment variables in your Vercel / deployment dashboard.
2. Deploy the updated Next.js application.
3. Verify production health by logging in on the live domain.

### Decommissioning AWS Resources (After 14 Days)

Once the new stack has run stably in production:

1. **AWS Cognito**: Disable the User Pool (`NEXT_PUBLIC_COGNITO_USER_POOL_ID`). After backup, delete the User Pool.
2. **AWS DynamoDB**:
   - Create an on-demand DynamoDB backup / export to S3 for disaster recovery.
   - Delete the DynamoDB table `VibeStudioCore`.
3. **AWS IAM**: Remove IAM permissions for DynamoDB and Cognito (`dynamodb:*`, `cognito-idp:*`). Preserve `s3:*` permissions for document storage.
