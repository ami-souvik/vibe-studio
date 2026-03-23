# 🏠 Interior Design Operating System (IDOS)

## 🚀 Overview

Interior Design Operating System (IDOS) is a SaaS platform designed to streamline the entire workflow of an interior design business — from lead generation to project execution and invoicing.

This system replaces fragmented tools like Excel, WhatsApp tracking, and manual processes with a centralized, scalable platform.

---

## 🎯 Problem Statement

Interior design businesses often struggle with:

* Unstructured lead management (Excel-based)
* Missed follow-ups
* Inconsistent site visit data
* Manual quotation creation
* Poor project visibility
* Disconnected execution tracking

IDOS solves this by providing a unified system.

---

## 🧩 Core Features

### 1. CRM (Lead Management)

* Capture and manage leads
* Track lead status
* Add call summaries
* Follow-up task management

---

### 2. Site Visit Management

* Structured data collection
* Property details
* Measurements
* Requirements
* Preferences
* Budget and timeline

---

### 3. Project Management

* Convert leads into projects
* Track tasks and subtasks
* Monitor execution progress
* Supervisor updates

---

### 4. Quotation System

* Create and manage quotations
* Item-based costing
* Editable and versioned

---

### 5. Payments & Invoicing

* Milestone-based payments
* Invoice generation
* Payment tracking

---

## 🧱 Tech Stack

### Frontend

* Next.js (App Router)
* TypeScript

### Backend

* Next.js API Routes (Serverless)

### Database

* AWS DynamoDB (Single-table design)

### Authentication

* AWS Cognito

### Deployment

* Vercel (Frontend)
* AWS (Backend Services)

---

## 🗄️ Database Design

Single table: `VibeStudioCore`

### Entity Types:

* Users
* Leads
* Projects
* Tasks
* Quotations
* Payments

### Key Pattern:

* PK: Entity identifier
* SK: Metadata / relations

---

## 🔐 Authentication

* AWS Cognito is used for:

  * User signup/login
  * Session management
* All protected routes require authentication

---

## 📁 Project Structure

```
/app
  /dashboard
  /leads
  /projects
  /quotation
  /payments

/components
/lib
  /db
  /api
  /utils

/pages/api
```

---

## ⚙️ Setup Instructions

### 1. Install dependencies

```bash
npm install
```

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

* CRM
* Site Visit Module
* Project Management
* Quotation System
* Payments Tracking

---

## 🔮 Future Enhancements

* AI-powered lead scoring
* Automated follow-ups
* Quotation generation using AI
* WhatsApp API integration
* Vendor management system
* Real-time project monitoring

---

## 🧠 Vision

IDOS aims to become the **central operating system for interior design businesses**, combining:

* CRM
* Project Management
* Financial tools
* AI-driven automation

---

## ⚠️ Notes

* Existing legacy CRM logic has been intentionally discarded
* Only authentication (AWS Cognito) is reused
* System is built for scalability and future AI integration

---

## 👨‍💻 Author

Built for modern interior design businesses aiming to scale efficiently.

---

## 📄 License

Private / Proprietary (customize as needed)
