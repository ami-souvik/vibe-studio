# 🏠 Atelier Operating System (AOS)

## 🚀 Overview

Atelier Operating System (AOS) is a SaaS platform designed to streamline the entire workflow of an interior design business — from lead generation to project execution and invoicing.

This system replaces fragmented tools like Excel, WhatsApp tracking, and manual processes with a centralized, scalable platform.

---

## 🎯 Problem Statement

Interior design businesses often struggle with:

- Unstructured lead management (Excel-based)
- Missed follow-ups
- Inconsistent site visit data
- Manual quotation creation
- Poor project visibility
- Disconnected execution tracking

AOS solves this by providing a unified system.

---

## 🧩 Core Features

### 1. CRM (Lead Management)

- Capture and manage leads
- Track lead status
- Add call summaries
- Follow-up task management

---

### 2. Site Visit Management

- Structured data collection
- Property details
- Measurements
- Requirements
- Preferences
- Budget and timeline

---

### 3. Project Management

- Convert leads into projects
- Track tasks and subtasks
- Monitor execution progress
- Supervisor updates

---

### 4. Quotation System

- Create and manage quotations
- Item-based costing
- Editable and versioned

---

### 5. Payments & Invoicing

- Milestone-based payments
- Invoice generation
- Payment tracking

---

## 🧱 Tech Stack

### Frontend

- Next.js (App Router)
- TypeScript

### Backend

- Next.js API Routes (Serverless)

### Database

- Supabase (PostgreSQL)

### Authentication

- Better Auth (PostgreSQL adapter with username & email/password)

### Deployment

- Vercel (Frontend & Serverless API)
- Supabase (Database & Auth)
- AWS S3 (Document & Asset Storage)

---

## 🗄️ Database Design

Relational PostgreSQL hosted on Supabase.

### Entity Tables:

- `user`, `account`, `session`, `verification`
- `leads`, `projects`, `site_visits`, `quotations`, `tasks`, `payments`
- `vendors`, `inventory`, `transactions`, `call_logs`
- `organization_settings`, `prices`, `presets`
- `chat_sessions`, `chat_messages`, `tool_prefs`, `usage_logs`

---

## 🔐 Authentication

- Better Auth is used for:
  - Username & password authentication
  - Multi-tenant organization scoping (`org_id`)
  - Session cookie management

- All protected dashboard routes require active session authentication

---

## 📁 Project Structure

```
/app
  /(auth)
  /(dashboard)
  /api
/components
/lib
  /auth
  /db
/supabase
```

---

## ⚙️ Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create `.env.local` (or copy from `.env.example`):

```ini
NEXT_PUBLIC_APP_URL=http://localhost:3892
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://postgres.<your-project-ref>:<db-password>@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true
BETTER_AUTH_SECRET=your-better-auth-secret
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET_NAME=
```

/quotation
/payments

/components
/lib
/db
/api
/utils

/pages/api

````

---

## ⚙️ Setup Instructions

### 1. Install dependencies

```bash
npm install
````

### 2. Configure Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_COGNITO_USER_POOL_ID=
NEXT_PUBLIC_COGNITO_CLIENT_ID=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
DYNAMODB_TABLE=VibeStudioCore
```

---

### 3. Run Development Server

```bash
npm run dev
```

---

## 📊 MVP Scope

Current version includes:

- CRM
- Site Visit Module
- Project Management
- Quotation System
- Payments Tracking

---

## 🔮 Future Enhancements

- AI-powered lead scoring
- Automated follow-ups
- Quotation generation using AI
- WhatsApp API integration
- Vendor management system
- Real-time project monitoring

---

## 🧠 Vision

AOS aims to become the **central operating system for interior design businesses**, combining:

- CRM
- Project Management
- Financial tools
- AI-driven automation

---

## ⚠️ Notes

- Existing legacy CRM logic has been intentionally discarded
- Only authentication (AWS Cognito) is reused
- System is built for scalability and future AI integration

---

## 👨‍💻 Author

Built for modern interior design businesses aiming to scale efficiently.

---

## 📄 License

Private / Proprietary (customize as needed)
