export interface ToolParameter {
  name: string;
  type: string;
  required: boolean;
  description?: string;
  enum?: string[];
  items?: { type: string; properties?: Record<string, ToolParameter> };
}

export interface ToolSchema {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const toolDefinitions: ToolSchema[] = [
  {
    name: "create_quotation",
    description:
      "Create a formal quotation with line items for a lead or project. Calculates total from individual item amounts.",
    parameters: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "ID of the project (provide this OR leadId)" },
        leadId: { type: "string", description: "ID of the lead (provide this OR projectId)" },
        lineItems: {
          type: "array",
          description: "List of work items with pricing",
          items: {
            type: "object",
            properties: {
              roomName: { type: "string", description: "Room or area e.g. 'Kitchen'" },
              item: { type: "string", description: "Work item name e.g. 'Modular Cabinet'" },
              material: { type: "string", description: "Material type e.g. 'MDF' (optional)" },
              details: { type: "string", description: "Additional item details (optional)" },
              quantity: { type: "number", description: "Quantity of units" },
              amount: { type: "number", description: "Unit price in Rs." },
            },
            required: ["roomName", "item", "quantity", "amount"],
          },
        },
        discount: { type: "number", description: "Discount amount in Rs. (default: 0)" },
        validUntil: {
          type: "string",
          description: "Quotation validity date YYYY-MM-DD (default: 30 days from now)",
        },
      },
      required: ["lineItems"],
    },
  },

  {
    name: "create_lead",
    description:
      "Create a new lead/enquiry in the CRM. Use when the user mentions a new client, inquiry, or prospect.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Full name of the lead/client" },
        phone: { type: "string", description: "Phone number (10+ digits)" },
        email: { type: "string", description: "Email address (optional)" },
        source: {
          type: "string",
          enum: ["facebook_ads", "whatsapp", "referral", "other"],
          description: "How the lead was acquired (default: other)",
        },
        location: { type: "string", description: "City or area of the property (optional)" },
        property_type: {
          type: "string",
          enum: ["flat", "house", "office"],
          description: "Type of property (optional)",
        },
        notes: { type: "string", description: "Additional context or requirements (optional)" },
      },
      required: ["name", "phone"],
    },
  },

  {
    name: "create_task",
    description:
      "Create a follow-up task or action item linked to a lead or project. Use when the user wants to schedule a call, site visit, or any action.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string", description: "Short description of the task" },
        entityType: {
          type: "string",
          enum: ["lead", "project"],
          description: "Whether this task is for a lead or project",
        },
        entityId: { type: "string", description: "ID of the lead or project" },
        dueDate: {
          type: "string",
          description: "Due date YYYY-MM-DD (default: tomorrow)",
        },
        taskType: {
          type: "string",
          enum: ["Follow-up", "Negotiation", "Quotation", "Site Visit", "Design", "Other"],
          description: "Category of the task (default: Follow-up)",
        },
        notes: { type: "string", description: "Additional context (optional)" },
      },
      required: ["title", "entityType", "entityId"],
    },
  },

  {
    name: "fetch_project_summary",
    description:
      "Retrieve a summary of a project: status, task counts, total payments collected, quotation totals. Use when the user asks about a project's progress.",
    parameters: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "ID of the project to summarise" },
      },
      required: ["projectId"],
    },
  },
];
