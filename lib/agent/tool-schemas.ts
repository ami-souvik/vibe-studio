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
];
