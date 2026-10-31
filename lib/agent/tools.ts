import { supabase } from "@/lib/db/supabase";
import crypto from "crypto";

export { toolDefinitions } from "./tool-schemas";

export interface ToolExecutionResponse {
  success: boolean;
  message: string;
  data?: unknown;
  entityType?: string;
  entityId?: string;
}

export const tools = {
  // ── Quotation ────────────────────────────────────────────────────────────
  create_quotation: async (
    _userId: string,
    args: {
      projectId?: string;
      leadId?: string;
      lineItems: {
        roomName: string;
        item: string;
        material?: string;
        details?: string;
        quantity: number;
        amount: number;
      }[];
      discount?: number;
      validUntil?: string;
    },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const discount = args.discount ?? 0;
    const validUntil =
      args.validUntil ??
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const lineItems = args.lineItems.map((li) => ({
      id: crypto.randomUUID(),
      roomName: li.roomName,
      item: li.item,
      ...(li.material && { material: li.material }),
      ...(li.details && { details: li.details }),
      size: "",
      quantity: li.quantity,
      amount: li.amount,
    }));

    const total = lineItems.reduce((sum, li) => sum + li.amount * li.quantity, 0);
    const finalPrice = total - discount;

    const parentId = args.projectId ?? args.leadId;
    if (!parentId) {
      return { success: false, message: "Either projectId or leadId must be provided." };
    }

    const newQuotation = {
      id,
      org_id: orgId,
      project_id: args.projectId || null,
      lead_id: args.leadId || null,
      version: 1,
      type: "CUSTOMER",
      line_items: lineItems,
      total,
      discount,
      final_price: finalPrice,
      total_amount: finalPrice,
      valid_until: validUntil,
      status: "DRAFT",
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("quotations").insert(newQuotation);
    if (error) {
      console.error("create_quotation Supabase error:", error);
      return { success: false, message: "Failed to create quotation in database." };
    }

    return {
      success: true,
      message: `Quotation created with ${lineItems.length} line item(s). Total: ₹${total.toLocaleString("en-IN")}, Final: ₹${finalPrice.toLocaleString("en-IN")} (after ₹${discount} discount).`,
      data: newQuotation,
      entityType: "quotation",
      entityId: id,
    };
  },

  // ── Lead ─────────────────────────────────────────────────────────────────
  create_lead: async (
    userId: string,
    args: {
      name: string;
      phone: string;
      email?: string;
      source?: string;
      location?: string;
      property_type?: string;
      notes?: string;
    },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dueDate = tomorrow.toISOString().split("T")[0];
    const taskId = crypto.randomUUID();

    const leadRecord = {
      id,
      org_id: orgId,
      name: args.name,
      phone: args.phone,
      email: args.email || null,
      source: args.source || "other",
      status: "new",
      location: args.location || null,
      property_type: args.property_type || null,
      notes: args.notes || null,
      lead_score: 0,
      created_at: now,
      updated_at: now,
    };

    const taskRecord = {
      id: taskId,
      org_id: orgId,
      entity_type: "lead",
      entity_id: id,
      title: "Initial contact",
      due_date: dueDate,
      status: "open",
      assigned_to: userId,
      created_at: now,
      updated_at: now,
    };

    const { error: leadErr } = await supabase.from("leads").insert(leadRecord);
    if (leadErr) {
      console.error("create_lead Supabase error:", leadErr);
      return { success: false, message: "Failed to create lead." };
    }

    await supabase.from("tasks").insert(taskRecord);

    return {
      success: true,
      message: `Lead created for ${args.name} (${args.phone}). A follow-up task has been scheduled for tomorrow.`,
      data: leadRecord,
      entityType: "lead",
      entityId: id,
    };
  },

  // ── Task ─────────────────────────────────────────────────────────────────
  create_task: async (
    userId: string,
    args: {
      title: string;
      entityType: "lead" | "project";
      entityId: string;
      dueDate?: string;
      taskType?: string;
      notes?: string;
    },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const dueDate = args.dueDate ?? new Date(Date.now() + 86400000).toISOString().split("T")[0];

    const taskRecord = {
      id,
      org_id: orgId,
      entity_type: args.entityType,
      entity_id: args.entityId,
      title: args.title,
      description: args.notes || null,
      due_date: dueDate,
      status: "open",
      assigned_to: userId,
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("tasks").insert(taskRecord);
    if (error) {
      console.error("create_task Supabase error:", error);
      return { success: false, message: "Failed to create task." };
    }

    return {
      success: true,
      message: `Task "${args.title}" created for ${args.entityType} and due ${dueDate}.`,
      data: taskRecord,
      entityType: "task",
      entityId: id,
    };
  },

  // ── Project Summary ───────────────────────────────────────────────────────
  fetch_project_summary: async (
    _userId: string,
    args: { projectId: string },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    try {
      const [projectRes, tasksRes, paymentsRes, quotationsRes] = await Promise.all([
        supabase
          .from("projects")
          .select("*")
          .eq("id", args.projectId)
          .eq("org_id", orgId)
          .maybeSingle(),
        supabase
          .from("tasks")
          .select("id, status, due_date, title")
          .eq("entity_id", args.projectId)
          .eq("org_id", orgId),
        supabase
          .from("payments")
          .select("id, amount, status, milestone")
          .eq("project_id", args.projectId)
          .eq("org_id", orgId),
        supabase
          .from("quotations")
          .select("id, total_amount, status, version")
          .eq("project_id", args.projectId)
          .eq("org_id", orgId),
      ]);

      const project = projectRes.data;
      if (!project) {
        return { success: false, message: `Project ${args.projectId} not found.` };
      }

      const tasks = tasksRes.data || [];
      const payments = paymentsRes.data || [];
      const quotations = quotationsRes.data || [];

      const openTasks = tasks.filter((t) => t.status === "open").length;
      const doneTasks = tasks.filter((t) => t.status === "done" || t.status === "completed").length;
      const paidAmount = payments
        .filter((p) => p.status?.toLowerCase() === "paid")
        .reduce((s, p) => s + (Number(p.amount) || 0), 0);
      const latestQuote = quotations.sort(
        (a, b) => (Number(b.version) || 0) - (Number(a.version) || 0)
      )[0];

      const summary = {
        name: project.name,
        status: project.status,
        tasks: { total: tasks.length, open: openTasks, done: doneTasks },
        payments: {
          total: payments.length,
          paidAmount,
          pendingAmount: payments
            .filter((p) => p.status?.toLowerCase() === "pending")
            .reduce((s, p) => s + (Number(p.amount) || 0), 0),
        },
        latestQuotation: latestQuote
          ? {
              totalAmount: latestQuote.total_amount,
              status: latestQuote.status,
              version: latestQuote.version,
            }
          : null,
      };

      return {
        success: true,
        message: `Project "${project.name}" is ${project.status}. Tasks: ${openTasks} open / ${doneTasks} done. Collected: ₹${paidAmount.toLocaleString("en-IN")}.${latestQuote ? ` Latest quote v${latestQuote.version}: ₹${Number(latestQuote.total_amount).toLocaleString("en-IN")} (${latestQuote.status}).` : ""}`,
        data: summary,
        entityType: "project",
        entityId: args.projectId,
      };
    } catch (e) {
      console.error("fetch_project_summary error:", e);
      return { success: false, message: "Failed to fetch project summary." };
    }
  },
};
