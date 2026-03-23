# IDOS Extension Implementation Plan

This plan outlines the incremental expansion of the Vibe Studio CRM into a full Interior Design Operating System (IDOS).

## Phase 1: Site Visit Module
- **Objective**: Capture detailed on-site measurements and client requirements.
- **Routes**:
  - `/site-visit/new?leadId=<id>`: Structured form for property details, measurements, and requirements.
  - `/site-visit/[id]`: View summarized data from the site visit.
- **API**: Extend `/api/site-visit` to handle complex objects for rooms and preferences.

## Phase 2: Global Task System
- **Objective**: Implement a unified task management system across Leads and Projects.
- **Tasks**:
  - Add `entityType` and `entityId` to the Task model.
  - Integrate Task section in `/leads/[id]` and `/projects/[id]`.
  - Automation: Auto-create "Follow-up" tasks on Lead creation.

## Phase 3: Lead Detail Enhancements
- **Objective**: Standardize data collection for leads.
- **Features**:
  - **Call Logs**: Track interactions with date, summary, and next steps.
  - **Structured Fields**: Budget, Intent (Low/Med/High), and Timeline.
  - **Workflow**: Implement a visual status tracker (New → Contacted → Qualified → Converted → Lost).

## Phase 4: Workflow Integration (Site Visit → Project)
- **Objective**: Seamlessly transition from the data collection phase to project execution.
- **Features**:
  - "Convert to Project" button in Site Visit view.
  - Logic to map requirements from Site Visit to the new Project entity.

## Phase 5: Project Execution & Subtasks
- **Objective**: Detailed project tracking for supervisors.
- **Features**:
  - Task + Subtask hierarchy (e.g., Wardrobe → Measurement → Installation).
  - Progress percentage tracking based on subtask completion.

## Phase 6: Quotation & Payments Polish
- **Objective**: Financial tracking and professional invoicing.
- **Features**:
  - Itemized quotations linked to project rooms.
  - Milestone tracking for payments (10% booking, 30% start, etc.).
  - Invoice generation (record of payment).

---

## Technical Stack
- **Frontend**: Next.js App Router, Lucide Icons, Shadcn/UI.
- **Backend**: Next.js API Routes, Zod Validation.
- **Database**: AWS DynamoDB (Single Table Design).
- **Auth**: AWS Cognito (Existing).
