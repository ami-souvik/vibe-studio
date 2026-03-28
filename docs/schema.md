# Database Schema Design (DynamoDB)

Single-table design approach for AOS (Interior Design Operating System).

Table Name: `VibeStudioCore`

## Partition Key and Sort Key Design

| Entity         | PK                  | SK                   | Example PK  | Example SK    | Description                               |
| -------------- | ------------------- | -------------------- | ----------- | ------------- | ----------------------------------------- |
| **User**       | USER#<userId>       | PROFILE#<userId>     | USER#123    | PROFILE#123   | User profile info                         |
| **Lead**       | LEAD#<leadId>       | METADATA#<leadId>    | LEAD#456    | METADATA#456  | Core lead information                     |
| **Project**    | PROJECT#<projectId> | METADATA#<projectId> | PROJECT#789 | METADATA#789  | Core project info                         |
| **Site Visit** | PROJECT#<projectId> | SITEVISIT#<visitId>  | PROJECT#789 | SITEVISIT#abc | Site visit draft attached to project/lead |
| **Quotation**  | PROJECT#<projectId> | QUOTATION#<quoteId>  | PROJECT#789 | QUOTATION#xyz | Quotation attached to a project           |
| **Task**       | PROJECT#<projectId> | TASK#<taskId>        | PROJECT#789 | TASK#101      | Task attached to a project                |
| **Subtask**    | TASK#<taskId>       | SUBTASK#<subtaskId>  | TASK#101    | SUBTASK#222   | Subtask attached to a task                |
| **Payment**    | PROJECT#<projectId> | PAYMENT#<paymentId>  | PROJECT#789 | PAYMENT#333   | Payment related to a project              |
| **Lead Task**  | LEAD#<leadId>       | TASK#<taskId>        | LEAD#456    | TASK#444      | Follow-up task attached to a lead         |

_Note: For simpler access patterns in MVP, we align Site Visits under Projects (or Leads if pre-project)._

## Global Secondary Indexes (GSIs)

### GSI1: Fetching lists by entity type or status

- **GSI1PK**: EntityType (e.g., `LEAD`, `PROJECT`, `TASK`)
- **GSI1SK**: Status/Date (e.g., `NEW#2024-01-01T00:00:00Z` or `IN_PROGRESS#2024-01-01T00:00:00Z`)
  - Enables queries like: "Get all leads with status NEW ordered by date"

### GSI2: Fetching items assigned to / owned by a user

- **GSI2PK**: USER#<userId> (Assigned user or supervisor)
- **GSI2SK**: EntityType#Status (e.g., `PROJECT#in_progress`, `TASK#open`)
  - Enables queries like: "Get all projects assigned to USER#123"

## Entities Schema details

### 1. Lead

- PK: `LEAD#<leadId>`
- SK: `METADATA#<leadId>`
- GSI1PK: `LEAD`
- GSI1SK: `<status>#<createdAt>`
- GSI2PK: `USER#<userId>`
- GSI2SK: `LEAD#<status>`
- Attributes:
  - `name`: String
  - `phone`: String
  - `source`: String (facebook_ads, etc)
  - `status`: String (new, contacted, qualified, converted, lost)
  - `lead_score`: Number
  - `last_contacted_at`: String (ISO date)
  - `call_summaries`: List of Objects

### 2. Project Draft / Site Visit

- PK: `LEAD#<leadId>` or `PROJECT#<projectId>`
- SK: `SITEVISIT#<visitId>`
- Attributes:
  - `propertyInfo`: Object (type, bhk, area, location)
  - `measurements`: List of Objects (room, dimensions)
  - `media`: List of S3 URLs
  - `requirements`: List of Objects (room, item)
  - `preferences`: Object (style, colors, materials)
  - `budget`: Object (min, max)
  - `timeline`: String
  - `notes`: String
  - `status`: String

### 3. Project

- PK: `PROJECT#<projectId>`
- SK: `METADATA#<projectId>`
- GSI1PK: `PROJECT`
- GSI1SK: `<status>#<createdAt>`
- GSI2PK: `USER#<supervisorId>`
- GSI2SK: `PROJECT#<status>`
- Attributes:
  - `name`: String
  - `status`: String (planning, in_progress, completed)
  - `clientId`: String (or leadId)
  - `createdAt`: String

### 4. Task

- PK: `PROJECT#<projectId>` or `LEAD#<leadId>`
- SK: `TASK#<taskId>`
- GSI1PK: `TASK`
- GSI1SK: `<status>#<dueDate>`
- GSI2PK: `USER#<assigneeId>`
- GSI2SK: `TASK#<status>`
- Attributes:
  - `title`: String
  - `status`: String
  - `dueDate`: String
  - `subtasks`: List of Objects (title, status)

### 5. Quotation

- PK: `PROJECT#<projectId>`
- SK: `QUOTATION#<quotationId>`
- Attributes:
  - `version`: Number
  - `lineItems`: List of Objects (room, item, material, cost)
  - `total`: Number
  - `createdAt`: String
  - `status`: String

### 6. Payment

- PK: `PROJECT#<projectId>`
- SK: `PAYMENT#<paymentId>`
- Attributes:
  - `milestone`: String (e.g., 10%, 30%, etc)
  - `amount`: Number
  - `status`: String (pending, paid)
  - `invoiceUrl`: String
  - `recordedAt`: String
