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
    name: "add_lead",
    description: "Add a new client lead with contact details and optional property information.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Full name of the lead" },
        phone: { type: "string", description: "Phone number (min 10 digits)" },
        email: { type: "string", description: "Email address (optional)" },
        source: {
          type: "string",
          enum: ["facebook_ads", "whatsapp", "referral", "other"],
          description: "How the lead was acquired",
        },
        property_type: {
          type: "string",
          enum: ["flat", "house", "office"],
          description: "Type of property the lead is interested in (optional)",
        },
        bhk: {
          type: "string",
          description: "Number of BHK e.g. '2', '3', '4BHK' (optional)",
        },
        location: {
          type: "string",
          description: "Property location or area e.g. 'Koramangala, Bangalore' (optional)",
        },
        notes: {
          type: "string",
          description: "Any additional notes or context about the lead (optional)",
        },
      },
      required: ["name", "phone", "source"],
    },
  },
  {
    name: "start_site_visit",
    description:
      "Initialize a site visit / property survey record for a lead. Creates a draft with property details and default room measurements.",
    parameters: {
      type: "object",
      properties: {
        leadId: { type: "string", description: "ID of the lead this site visit is for" },
        location: { type: "string", description: "Full property address or area" },
        propertyType: {
          type: "string",
          enum: ["flat", "house"],
          description: "Type of property (default: flat)",
        },
        bhk: {
          type: "number",
          description: "Number of bedrooms e.g. 2 or 3 (default: 2)",
        },
        area: {
          type: "number",
          description: "Carpet area in square feet (optional)",
        },
        style: {
          type: "string",
          description:
            "Design style preference e.g. 'Modern', 'Contemporary', 'Minimalist' (optional)",
        },
        timeline: {
          type: "string",
          description: "Expected project timeline e.g. '3 months', '6 months' (optional)",
        },
        notes: {
          type: "string",
          description: "Additional notes or special requirements (optional)",
        },
      },
      required: ["leadId", "location"],
    },
  },
  {
    name: "create_quotation",
    description:
      "Create a formal quotation with line items for a lead or project. Calculates total from individual item amounts.",
    parameters: {
      type: "object",
      properties: {
        projectId: {
          type: "string",
          description: "ID of the project (provide this OR leadId)",
        },
        leadId: {
          type: "string",
          description: "ID of the lead (provide this OR projectId)",
        },
        lineItems: {
          type: "array",
          description: "List of work items with pricing",
          items: {
            type: "object",
            properties: {
              roomName: {
                type: "string",
                description: "Room or area e.g. 'Kitchen', 'Living Room', 'Master Bedroom'",
              },
              item: {
                type: "string",
                description: "Work item name e.g. 'Modular Cabinet', 'False Ceiling'",
              },
              material: {
                type: "string",
                description: "Material type e.g. 'MDF', 'MR', 'BWP_710' (optional)",
              },
              details: {
                type: "string",
                description: "Additional item details or specs (optional)",
              },
              quantity: {
                type: "number",
                description: "Quantity of units",
              },
              amount: {
                type: "number",
                description: "Unit price in Rs.",
              },
            },
            required: ["roomName", "item", "quantity", "amount"],
          },
        },
        discount: {
          type: "number",
          description: "Discount amount in Rs. (default: 0)",
        },
        validUntil: {
          type: "string",
          description: "Quotation validity date in YYYY-MM-DD format (default: 30 days from now)",
        },
      },
      required: ["lineItems"],
    },
  },
  {
    name: "add_follow_up",
    description: "Record a call summary and set the next follow-up date for a lead.",
    parameters: {
      type: "object",
      properties: {
        leadId: { type: "string", description: "ID of the lead" },
        summary: { type: "string", description: "Summary of the call or interaction" },
        nextStep: { type: "string", description: "What needs to happen next" },
        followUpDate: {
          type: "string",
          description: "Date of next follow-up in YYYY-MM-DD format (optional)",
        },
      },
      required: ["leadId", "summary", "nextStep"],
    },
  },
  {
    name: "add_next_action",
    description: "Add a specific executable task linked to a lead or project.",
    parameters: {
      type: "object",
      properties: {
        entityId: { type: "string", description: "ID of the lead or project" },
        entityType: {
          type: "string",
          enum: ["lead", "project"],
          description: "Whether the task is for a lead or project",
        },
        title: { type: "string", description: "Task title or description" },
        dueDate: { type: "string", description: "Due date in YYYY-MM-DD format" },
      },
      required: ["entityId", "entityType", "title", "dueDate"],
    },
  },
  {
    name: "convert_lead",
    description: "Convert a qualified lead into a formal interior design project.",
    parameters: {
      type: "object",
      properties: {
        leadId: { type: "string", description: "ID of the lead to convert" },
        projectName: {
          type: "string",
          description: "Name for the new project e.g. 'Sharma Residence - Koramangala'",
        },
      },
      required: ["leadId", "projectName"],
    },
  },
  {
    name: "record_payment",
    description: "Record a financial payment received for a project milestone.",
    parameters: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "ID of the project" },
        amount: { type: "number", description: "Payment amount in Rs." },
        milestone: {
          type: "string",
          description: "Milestone name e.g. 'Design Advance', 'Material Advance', 'Final Payment'",
        },
      },
      required: ["projectId", "amount", "milestone"],
    },
  },
];
