-- ==============================================================================
-- Atelier Operating System (AOS) - Supabase Database Schema
-- Migration from AWS DynamoDB Single-Table to Relational PostgreSQL (Supabase)
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. Better Auth Tables (Authentication & Session Management)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "user" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  "image" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Username Plugin Fields
  "username" TEXT UNIQUE,
  "displayUsername" TEXT,
  -- Custom Studio SaaS Fields
  "role" TEXT NOT NULL DEFAULT 'OPERATIONS',
  "org_id" TEXT,
  "org_name" TEXT
);

CREATE TABLE IF NOT EXISTS "session" (
  "id" TEXT PRIMARY KEY,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "account" (
  "id" TEXT PRIMARY KEY,
  "accountId" TEXT NOT NULL,
  "providerId" TEXT NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "idToken" TEXT,
  "accessTokenExpiresAt" TIMESTAMPTZ,
  "refreshTokenExpiresAt" TIMESTAMPTZ,
  "scope" TEXT,
  "password" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "verification" (
  "id" TEXT PRIMARY KEY,
  "identifier" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_username ON "user"("username");
CREATE INDEX IF NOT EXISTS idx_user_org_id ON "user"("org_id");
CREATE INDEX IF NOT EXISTS idx_session_user_id ON "session"("userId");
CREATE INDEX IF NOT EXISTS idx_account_user_id ON "account"("userId");

-- ------------------------------------------------------------------------------
-- 2. CRM & Pipeline: Leads
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "leads" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT,
  "city" TEXT,
  "budget_range" TEXT,
  "property_type" TEXT,
  "source" TEXT NOT NULL DEFAULT 'other',
  "status" TEXT NOT NULL DEFAULT 'new',
  "project_id" TEXT,
  "lead_score" NUMERIC DEFAULT 0,
  "location" TEXT,
  "notes" TEXT,
  "last_contacted_at" TIMESTAMPTZ,
  "next_follow_up" TIMESTAMPTZ,
  "rejected_reason" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_org_status ON "leads"("org_id", "status");
CREATE INDEX IF NOT EXISTS idx_leads_org_created ON "leads"("org_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON "leads"("phone");

-- ------------------------------------------------------------------------------
-- 3. Projects
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "projects" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "lead_id" TEXT,
  "site_visit_id" TEXT,
  "name" TEXT NOT NULL,
  "client_name" TEXT NOT NULL,
  "budget" NUMERIC NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'planning',
  "supervisor_id" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_org_status ON "projects"("org_id", "status");
CREATE INDEX IF NOT EXISTS idx_projects_org_created ON "projects"("org_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS idx_projects_supervisor ON "projects"("supervisor_id");
CREATE INDEX IF NOT EXISTS idx_projects_lead_id ON "projects"("lead_id");

-- ------------------------------------------------------------------------------
-- 4. Site Visits
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "site_visits" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "lead_id" TEXT,
  "project_id" TEXT,
  "property_info" JSONB DEFAULT '{}'::jsonb,
  "measurements" JSONB DEFAULT '[]'::jsonb,
  "media" JSONB DEFAULT '[]'::jsonb,
  "requirements" JSONB DEFAULT '[]'::jsonb,
  "preferences" JSONB DEFAULT '{}'::jsonb,
  "budget" JSONB DEFAULT '{}'::jsonb,
  "timeline" TEXT,
  "notes" TEXT,
  "status" TEXT DEFAULT 'draft',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_org ON "site_visits"("org_id");
CREATE INDEX IF NOT EXISTS idx_site_visits_project ON "site_visits"("project_id");
CREATE INDEX IF NOT EXISTS idx_site_visits_lead ON "site_visits"("lead_id");

-- ------------------------------------------------------------------------------
-- 5. Quotations
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "quotations" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "project_id" TEXT,
  "lead_id" TEXT,
  "version" INTEGER NOT NULL DEFAULT 1,
  "type" TEXT NOT NULL DEFAULT 'CUSTOMER',
  "sections" JSONB DEFAULT '[]'::jsonb,
  "line_items" JSONB DEFAULT '[]'::jsonb,
  "total" NUMERIC NOT NULL DEFAULT 0,
  "discount" NUMERIC NOT NULL DEFAULT 0,
  "final_price" NUMERIC NOT NULL DEFAULT 0,
  "total_amount" NUMERIC NOT NULL DEFAULT 0,
  "valid_until" TEXT,
  "material_details" JSONB DEFAULT '[]'::jsonb,
  "warranty_details" JSONB DEFAULT '[]'::jsonb,
  "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quotations_org ON "quotations"("org_id");
CREATE INDEX IF NOT EXISTS idx_quotations_project ON "quotations"("project_id");
CREATE INDEX IF NOT EXISTS idx_quotations_lead ON "quotations"("lead_id");

-- ------------------------------------------------------------------------------
-- 6. Tasks
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "tasks" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "entity_type" TEXT NOT NULL DEFAULT 'project',
  "entity_id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "status" TEXT NOT NULL DEFAULT 'open',
  "due_date" TEXT,
  "assigned_to" TEXT,
  "subtasks" JSONB DEFAULT '[]'::jsonb,
  "documents" JSONB DEFAULT '[]'::jsonb,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_org ON "tasks"("org_id");
CREATE INDEX IF NOT EXISTS idx_tasks_entity ON "tasks"("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON "tasks"("assigned_to");
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON "tasks"("due_date");

-- ------------------------------------------------------------------------------
-- 7. Payments
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "payments" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "project_id" TEXT NOT NULL,
  "milestone" TEXT NOT NULL,
  "amount" NUMERIC NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "invoice_url" TEXT,
  "recorded_at" TIMESTAMPTZ DEFAULT NOW(),
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_org ON "payments"("org_id");
CREATE INDEX IF NOT EXISTS idx_payments_project ON "payments"("project_id");
CREATE INDEX IF NOT EXISTS idx_payments_status ON "payments"("status");

-- ------------------------------------------------------------------------------
-- 8. Vendors
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "vendors" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "contact_person" TEXT,
  "phone" TEXT NOT NULL,
  "email" TEXT,
  "category" TEXT NOT NULL DEFAULT 'OTHER',
  "city" TEXT,
  "address" TEXT,
  "services" JSONB DEFAULT '[]'::jsonb,
  "gst" TEXT,
  "notes" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendors_org ON "vendors"("org_id");
CREATE INDEX IF NOT EXISTS idx_vendors_category ON "vendors"("category");

-- ------------------------------------------------------------------------------
-- 9. Inventory
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "inventory" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "unit" TEXT NOT NULL DEFAULT 'pcs',
  "stock_level" NUMERIC NOT NULL DEFAULT 0,
  "unit_price" NUMERIC NOT NULL DEFAULT 0,
  "reorder_level" NUMERIC DEFAULT 0,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventory_org ON "inventory"("org_id");
CREATE INDEX IF NOT EXISTS idx_inventory_category ON "inventory"("category");

-- ------------------------------------------------------------------------------
-- 10. Financial Transactions
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "transactions" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "project_id" TEXT,
  "type" TEXT NOT NULL, -- 'income' or 'expense'
  "category" TEXT NOT NULL,
  "sub_category" TEXT,
  "amount" NUMERIC NOT NULL DEFAULT 0,
  "date" TEXT NOT NULL,
  "description" TEXT,
  "receipt_url" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_org ON "transactions"("org_id");
CREATE INDEX IF NOT EXISTS idx_transactions_project ON "transactions"("project_id");
CREATE INDEX IF NOT EXISTS idx_transactions_type ON "transactions"("type");

-- ------------------------------------------------------------------------------
-- 11. Call Logs
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "call_logs" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT NOT NULL,
  "lead_id" TEXT NOT NULL,
  "duration" NUMERIC DEFAULT 0,
  "summary" TEXT,
  "outcome" TEXT,
  "next_step" TEXT,
  "follow_up_date" TEXT,
  "date" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_call_logs_lead ON "call_logs"("lead_id");
CREATE INDEX IF NOT EXISTS idx_call_logs_org ON "call_logs"("org_id");

-- ------------------------------------------------------------------------------
-- 12. Organization Settings & Template Configurations
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "organization_settings" (
  "id" TEXT PRIMARY KEY, -- e.g. orgId or 'CONFIG'
  "org_id" TEXT NOT NULL UNIQUE,
  "company_name" TEXT,
  "company_tagline" TEXT,
  "company_address" TEXT,
  "company_phone" TEXT,
  "company_email" TEXT,
  "company_logo_url" TEXT,
  "accent_color" TEXT DEFAULT '#F05722',
  "header_text" TEXT,
  "footer_text" TEXT,
  "terms_conditions" TEXT,
  "agreement_text" TEXT,
  "payment_milestones" JSONB DEFAULT '[]'::jsonb,
  "master_material_details" JSONB DEFAULT '[]'::jsonb,
  "master_warranty_details" JSONB DEFAULT '[]'::jsonb,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 13. Pricing Master & Catalog Presets
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "prices" (
  "id" TEXT PRIMARY KEY, -- 'LATEST' or version ID
  "org_id" TEXT,
  "data" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "version" INTEGER DEFAULT 1,
  "updated_by" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "presets" (
  "id" TEXT PRIMARY KEY, -- 'LATEST' or custom ID
  "org_id" TEXT,
  "data" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "updated_by" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 14. Chat Sessions, Messages & Tool Preferences (AI Agent)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "chat_sessions" (
  "id" TEXT PRIMARY KEY,
  "org_id" TEXT,
  "user_id" TEXT NOT NULL,
  "title" TEXT NOT NULL DEFAULT 'New Chat',
  "last_message_at" TIMESTAMPTZ DEFAULT NOW(),
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON "chat_sessions"("user_id");

CREATE TABLE IF NOT EXISTS "chat_messages" (
  "id" TEXT PRIMARY KEY,
  "session_id" TEXT NOT NULL REFERENCES "chat_sessions"("id") ON DELETE CASCADE,
  "org_id" TEXT,
  "user_id" TEXT,
  "role" TEXT NOT NULL, -- 'user' or 'assistant'
  "content" TEXT NOT NULL,
  "metadata" JSONB DEFAULT '{}'::jsonb,
  "timestamp" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON "chat_messages"("session_id", "timestamp" ASC);

CREATE TABLE IF NOT EXISTS "tool_prefs" (
  "id" TEXT PRIMARY KEY, -- e.g. user email or user ID
  "user_id" TEXT NOT NULL UNIQUE,
  "org_id" TEXT,
  "enabled_tools" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "usage_logs" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "agent_id" TEXT,
  "type" TEXT NOT NULL,
  "model" TEXT NOT NULL,
  "input" JSONB,
  "output" JSONB,
  "tokens" JSONB,
  "metadata" JSONB DEFAULT '{}'::jsonb,
  "timestamp" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usage_logs_user ON "usage_logs"("user_id");
