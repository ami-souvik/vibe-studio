export interface ServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ---------------------------------------------------------------------------
// Workspace / Multi-user Org
// ---------------------------------------------------------------------------

export type WorkspaceMemberRole = "admin" | "member" | "viewer";

/**
 * DynamoDB key: PK = ORG#{orgId}, SK = MEMBER#{userId}
 * GSI1:         PK = USER#{userId}, SK = ORG#{orgId}  (look up all orgs a user belongs to)
 */
export interface WorkspaceMemberRecord {
  PK: string; // ORG#{orgId}
  SK: string; // MEMBER#{userId}
  GSI1PK: string; // USER#{userId}
  GSI1SK: string; // ORG#{orgId}
  org_id: string;
  user_id: string;
  role: WorkspaceMemberRole;
  invited_by: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type AgentRole = "chat" | "cos" | "worker";

export interface AgentScheduleConfig {
  cron: string;
  payload: string;
  enabled: boolean;
}

export type SystemToolType = "search_the_web" | "browse_url" | "create_lead";

export interface AgentRoleConfig {
  role: AgentRole;
  cos_agent_id?: string;
  worker_agent_ids?: string[];
  worker_skills?: string[];
  routing_instructions?: string;
  approval_required?: boolean;
  schedule?: AgentScheduleConfig;
  system_tools?: SystemToolType[];
  business_tools?: string[];
}

// ---------------------------------------------------------------------------
// Channels, Events, Tasks — Autonomous Agentic Platform
// ---------------------------------------------------------------------------

export type ChannelType = "whatsapp" | "instagram" | "slack" | "email" | "airtable" | "generic";

export type MessageType =
  | "text"
  | "button_reply"
  | "record_insert"
  | "form_submit"
  | "image"
  | "document"
  | "audio"
  | "video";

export interface NormalizedEvent {
  sender_id: string;
  sender_name?: string;
  sender_contact?: string;
  message_type: MessageType;
  text?: string;
  attachments?: Array<{
    type: string;
    url: string;
    media_id?: string;
    filename?: string;
    mime_type?: string;
  }>;
  metadata?: Record<string, unknown>;
  should_reply: boolean;
  reply_recipient_id: string;
}

export interface ChannelCredentials {
  access_token_ref?: string;
  verify_token?: string;
  phone_number_id?: string;
  workspace_id?: string;
  base_id?: string;
  table_name?: string;
  mailbox_address?: string;
  signing_secret_ref?: string;
  /** Dev-only: plaintext tokens stored directly in DDB when SECRET_NAME is unset */
  access_token_dev?: string;
  signing_secret_dev?: string;
}

export interface ChannelRecord {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  channel_id: string;
  agent_id: string;
  user_id: string;
  channel_type: ChannelType;
  channel_name: string;
  credentials: ChannelCredentials;
  webhook_path: string;
  verify_token: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type EventStatus = "pending" | "processing" | "routed" | "completed" | "failed";

export interface EventRecord {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  event_id: string;
  agent_id: string;
  user_id: string;
  channel_id: string;
  channel_type: ChannelType;
  status: EventStatus;
  normalized: NormalizedEvent;
  raw_payload: string;
  received_at: string;
  updated_at: string;
}

export type TaskStatus =
  | "queued"
  | "executing"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "awaiting_result"
  | "completed"
  | "failed";

export interface TaskResult {
  output: string;
  actions_taken: Array<{ action_id: string; result: unknown }>;
  completed_at: string;
}

export interface TaskRecord {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  GSI2PK: string;
  GSI2SK: string;
  task_id: string;
  cos_agent_id: string;
  worker_agent_id: string;
  event_id: string;
  event_agent_id: string;
  status: TaskStatus;
  instructions: string;
  context: {
    sender_id: string;
    channel_id: string;
    channel_type: ChannelType;
    original_text: string;
    rag_context?: string;
  };
  result?: TaskResult;
  error?: string;
  created_at: string;
  updated_at: string;
}

export type AuditNodeStatus = "started" | "completed" | "failed";

// DynamoDB key: PK = AGENT#<cosAgentId>, SK = AUDIT#<ts>#<auditId>
// GSI1:         PK = TASK#<taskId>,       SK = AUDIT#<ts>
export interface AuditRecord {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  audit_id: string;
  task_id: string;
  cos_agent_id: string;
  node_name: string;
  status: AuditNodeStatus;
  input_summary: string;
  output_summary: string;
  duration_ms: number;
  error?: string;
  created_at: string;
}

export interface KnowledgeIngestEvent {
  user_id: string;
  agent_id: string;
  source_id: string;
  source_type: string;
  data: string;
  title?: string | null;
}

export interface VectorQueryRequest {
  agent_id: string;
  user_id: string;
  query: string;
  top_k?: number;
}

export interface VectorQueryResult {
  content: string;
  metadata: Record<string, unknown>;
  score: number;
}

// ---------------------------------------------------------------------------
// Leads / CRM
// ---------------------------------------------------------------------------

export type LeadStage = "new" | "qualified" | "quoted" | "converted" | "lost";

// DynamoDB key: PK = AGENT#<agentId>, SK = LEAD#<leadId>
export interface LeadRecord {
  PK: string; // AGENT#<agentId>
  SK: string; // LEAD#<leadId>
  lead_id: string;
  agent_id: string;
  user_id: string;
  name?: string;
  contact?: string;
  stage: LeadStage;
  score: number;
  channel_type?: string;
  session_id?: string;
  metadata?: Record<string, unknown>;
  notes?: string;
  created_at: string;
  updated_at: string;
}
