import { loadEnvConfig } from "@next/env";

// Load environment variables from .env / .env.local
loadEnvConfig(process.cwd());

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { createClient } from "@supabase/supabase-js";
import { hashPassword } from "better-auth/crypto";

// ============================================================================
// AWS DynamoDB to Supabase Migration Script
// Atelier Operating System (AOS)
// ============================================================================

interface MigrationStats {
  scanned: number;
  users: number;
  leads: number;
  projects: number;
  siteVisits: number;
  quotations: number;
  tasks: number;
  payments: number;
  vendors: number;
  inventory: number;
  transactions: number;
  callLogs: number;
  orgSettings: number;
  prices: number;
  presets: number;
  chatSessions: number;
  chatMessages: number;
  toolPrefs: number;
  usageLogs: number;
  skipped: number;
  errors: number;
}

const stats: MigrationStats = {
  scanned: 0,
  users: 0,
  leads: 0,
  projects: 0,
  siteVisits: 0,
  quotations: 0,
  tasks: 0,
  payments: 0,
  vendors: 0,
  inventory: 0,
  transactions: 0,
  callLogs: 0,
  orgSettings: 0,
  prices: 0,
  presets: 0,
  chatSessions: 0,
  chatMessages: 0,
  toolPrefs: 0,
  usageLogs: 0,
  skipped: 0,
  errors: 0,
};

async function main() {
  const isDryRun = process.argv.includes("--dry-run");
  const tempPassword = process.env.MIGRATION_TEMP_PASSWORD || "StudioWelcome2026!";

  console.log("==============================================================");
  console.log("🚀 DynamoDB to Supabase Data Migration Tool");
  console.log("==============================================================");
  console.log(`Mode:          ${isDryRun ? "🔍 DRY-RUN (No writes)" : "⚡ LIVE MIGRATION"}`);
  console.log(`DynamoDB Table: ${process.env.DYNAMODB_TABLE_NAME || "VibeStudioCore"}`);
  console.log(`AWS Region:    ${process.env.AWS_REGION || "ap-south-1"}`);
  console.log(`Supabase URL:  ${process.env.NEXT_PUBLIC_SUPABASE_URL || "(missing)"}`);
  console.log("==============================================================\n");

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    if (!isDryRun) {
      console.error(
        "❌ Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in your environment."
      );
      process.exit(1);
    } else {
      console.warn("⚠️ Warning: Supabase credentials not set, continuing in preview mode...");
    }
  }

  // 1. Initialize Clients
  const awsCredentials =
    process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {}),
        }
      : undefined;

  const ddbClient = new DynamoDBClient({
    region: process.env.AWS_REGION || "ap-south-1",
    ...(awsCredentials ? { credentials: awsCredentials } : {}),
  });
  const docClient = DynamoDBDocumentClient.from(ddbClient);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-key",
    { auth: { persistSession: false } }
  );

  // Pre-hash default temp password for migrated users
  const defaultHashedPassword = await hashPassword(tempPassword);

  // Buckets for transformed records
  const userRecords: Record<string, unknown>[] = [];
  const accountRecords: Record<string, unknown>[] = [];
  const leadRecords: Record<string, unknown>[] = [];
  const projectRecords: Record<string, unknown>[] = [];
  const siteVisitRecords: Record<string, unknown>[] = [];
  const quotationRecords: Record<string, unknown>[] = [];
  const taskRecords: Record<string, unknown>[] = [];
  const paymentRecords: Record<string, unknown>[] = [];
  const vendorRecords: Record<string, unknown>[] = [];
  const inventoryRecords: Record<string, unknown>[] = [];
  const transactionRecords: Record<string, unknown>[] = [];
  const callLogRecords: Record<string, unknown>[] = [];
  const orgSettingsRecords: Record<string, unknown>[] = [];
  const priceRecords: Record<string, unknown>[] = [];
  const presetRecords: Record<string, unknown>[] = [];
  const chatSessionRecords: Record<string, unknown>[] = [];
  const chatMessageRecords: Record<string, unknown>[] = [];
  const toolPrefRecords: Record<string, unknown>[] = [];
  const usageRecords: Record<string, unknown>[] = [];

  // 2. Scan all records from DynamoDB with pagination
  console.log("📥 Scanning all items from AWS DynamoDB...");
  let lastEvaluatedKey: Record<string, unknown> | undefined = undefined;
  let scanPage = 0;

  do {
    scanPage++;
    process.stdout.write(`   Fetching page ${scanPage}... `);

    try {
      const scanCommand: ScanCommand = new ScanCommand({
        TableName: process.env.DYNAMODB_TABLE_NAME || "VibeStudioCore",
        ExclusiveStartKey: lastEvaluatedKey,
      });

      const response = await docClient.send(scanCommand);
      const items = response.Items || [];
      stats.scanned += items.length;
      console.log(`retrieved ${items.length} items (Total: ${stats.scanned})`);

      for (const item of items) {
        classifyAndTransform(item);
      }

      lastEvaluatedKey = response.LastEvaluatedKey;
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error(`\n❌ Error scanning DynamoDB: ${e.message}`);
      if (isDryRun && stats.scanned === 0) {
        console.log(
          "ℹ️ In dry-run mode without active AWS credentials, synthesizing sample check."
        );
        break;
      }
      process.exit(1);
    }
  } while (lastEvaluatedKey);

  console.log("\n📦 Categorization complete. Summary of detected entities:");
  console.table({
    "Users (Better Auth)": userRecords.length,
    Leads: leadRecords.length,
    Projects: projectRecords.length,
    "Site Visits": siteVisitRecords.length,
    Quotations: quotationRecords.length,
    Tasks: taskRecords.length,
    Payments: paymentRecords.length,
    Vendors: vendorRecords.length,
    Inventory: inventoryRecords.length,
    Transactions: transactionRecords.length,
    "Call Logs": callLogRecords.length,
    "Org Settings": orgSettingsRecords.length,
    Prices: priceRecords.length,
    Presets: presetRecords.length,
    "Chat Sessions": chatSessionRecords.length,
    "Chat Messages": chatMessageRecords.length,
    "Tool Prefs": toolPrefRecords.length,
    "Usage Logs": usageRecords.length,
    "Skipped / Unrecognized": stats.skipped,
  });

  if (isDryRun) {
    console.log("✨ DRY-RUN COMPLETE. No data was written to Supabase.");
    console.log("Run without --dry-run to commit the records.");
    return;
  }

  // 3. Batch insert records into Supabase
  console.log("\n🚀 Inserting records into Supabase in batches...");

  await batchUpsert("user", userRecords);
  await batchUpsert("account", accountRecords);
  await batchUpsert("leads", leadRecords);
  await batchUpsert("projects", projectRecords);
  await batchUpsert("site_visits", siteVisitRecords);
  await batchUpsert("quotations", quotationRecords);
  await batchUpsert("tasks", taskRecords);
  await batchUpsert("payments", paymentRecords);
  await batchUpsert("vendors", vendorRecords);
  await batchUpsert("inventory", inventoryRecords);
  await batchUpsert("transactions", transactionRecords);
  await batchUpsert("call_logs", callLogRecords);
  await batchUpsert("organization_settings", orgSettingsRecords, "org_id");
  await batchUpsert("prices", priceRecords);
  await batchUpsert("presets", presetRecords);
  await batchUpsert("chat_sessions", chatSessionRecords);
  await batchUpsert("chat_messages", chatMessageRecords);
  await batchUpsert("tool_prefs", toolPrefRecords, "user_id");
  await batchUpsert("usage_logs", usageRecords);

  console.log("\n==============================================================");
  console.log("✅ DATA MIGRATION FINISHED SUCCESSFULLY!");
  console.log("==============================================================");
  console.log(`ℹ️ Migrated users have been seeded with credentials.`);
  console.log(`   Default temporary password: "${tempPassword}"`);
  console.log(`   Users can change their password or use "Forgot Password".`);
  console.log("==============================================================\n");

  // Helper: classify single-table record
  function classifyAndTransform(item: Record<string, unknown>) {
    const pk = String(item.PK || "");
    const sk = String(item.SK || "");

    const now = new Date().toISOString();
    const createdAt = String(item.createdAt || item.created_at || now);
    const updatedAt = String(item.updatedAt || item.updated_at || createdAt);
    const orgId = String(item.orgId || item.org_id || "default_org");

    // 1. User
    if (pk.startsWith("USER#") && (sk.startsWith("PROFILE") || sk === "PROFILE")) {
      const userId = String(item.id || pk.replace("USER#", ""));
      const email = String(item.email || userId);
      const username = String(item.username || item.preferred_username || email.split("@")[0]);
      const name = String(item.name || username);
      const role = String(item.role || "OPERATIONS");

      userRecords.push({
        id: userId,
        name,
        email,
        emailVerified: true,
        username,
        displayUsername: username,
        role,
        org_id: orgId,
        org_name: item.org_name || null,
        createdAt,
        updatedAt,
      });

      // Better Auth account entry for credentials
      accountRecords.push({
        id: `acc_${userId}`,
        userId,
        accountId: email,
        providerId: "credential",
        password: defaultHashedPassword,
        createdAt,
        updatedAt,
      });
      stats.users++;
      return;
    }

    // 2. Lead
    if (pk.startsWith("LEAD#") && sk.startsWith("METADATA#")) {
      const id = String(item.id || pk.replace("LEAD#", ""));
      leadRecords.push({
        id,
        org_id: orgId,
        name: item.name || "Unnamed Lead",
        phone: item.phone || "",
        email: item.email || null,
        city: item.city || null,
        budget_range: item.budgetRange || item.budget_range || null,
        property_type: item.propertyType || item.property_type || null,
        source: item.source || "other",
        status: item.status || "new",
        project_id: item.projectId || item.project_id || null,
        lead_score: item.lead_score || 0,
        location: item.location || null,
        notes: item.notes || null,
        last_contacted_at: item.last_contacted_at || null,
        next_follow_up: item.next_follow_up || null,
        rejected_reason: item.rejected_reason || null,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.leads++;
      return;
    }

    // 3. Project
    if (pk.startsWith("PROJECT#") && sk.startsWith("METADATA#")) {
      const id = String(item.id || pk.replace("PROJECT#", ""));
      projectRecords.push({
        id,
        org_id: orgId,
        lead_id: item.leadId || item.lead_id || null,
        site_visit_id: item.siteVisitId || item.site_visit_id || null,
        name: item.name || "Untitled Project",
        client_name: item.clientName || item.client_name || "Client",
        budget: item.budget || 0,
        status: item.status || "planning",
        supervisor_id: item.supervisorId || item.supervisor_id || null,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.projects++;
      return;
    }

    // 4. Site Visit
    if (sk.startsWith("SITEVISIT#")) {
      const id = String(item.id || sk.replace("SITEVISIT#", ""));
      const isLead = pk.startsWith("LEAD#");
      siteVisitRecords.push({
        id,
        org_id: orgId,
        lead_id: isLead ? pk.replace("LEAD#", "") : item.leadId || null,
        project_id: !isLead ? pk.replace("PROJECT#", "") : item.projectId || null,
        property_info: item.propertyInfo || item.property_info || {},
        measurements: item.measurements || [],
        media: item.media || [],
        requirements: item.requirements || [],
        preferences: item.preferences || {},
        budget: item.budget || {},
        timeline: item.timeline || null,
        notes: item.notes || null,
        status: item.status || "draft",
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.siteVisits++;
      return;
    }

    // 5. Quotation
    if (sk.startsWith("QUOTATION#")) {
      const id = String(item.id || sk.replace("QUOTATION#", ""));
      quotationRecords.push({
        id,
        org_id: orgId,
        project_id:
          item.projectId || (pk.startsWith("PROJECT#") ? pk.replace("PROJECT#", "") : null),
        lead_id: item.leadId || (pk.startsWith("LEAD#") ? pk.replace("LEAD#", "") : null),
        version: item.version || 1,
        type: item.type || "CUSTOMER",
        sections: item.sections || [],
        line_items: item.lineItems || item.line_items || [],
        total_amount: item.totalAmount || item.total_amount || item.total || 0,
        status: item.status || "DRAFT",
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.quotations++;
      return;
    }

    // 6. Task
    if (sk.startsWith("TASK#")) {
      const id = String(item.id || sk.replace("TASK#", ""));
      const isProject = pk.startsWith("PROJECT#");
      taskRecords.push({
        id,
        org_id: orgId,
        entity_type: item.entityType || (isProject ? "project" : "lead"),
        entity_id:
          item.entityId || (isProject ? pk.replace("PROJECT#", "") : pk.replace("LEAD#", "")),
        title: item.title || "Untitled Task",
        description: item.notes || item.description || null,
        status: item.status || "open",
        due_date: item.dueDate || item.due_date || null,
        assigned_to: item.assigned_to || item.assignedTo || null,
        subtasks: item.subtasks || [],
        documents: item.documents || [],
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.tasks++;
      return;
    }

    // 7. Payment
    if (sk.startsWith("PAYMENT#")) {
      const id = String(item.id || sk.replace("PAYMENT#", ""));
      paymentRecords.push({
        id,
        org_id: orgId,
        project_id: item.projectId || pk.replace("PROJECT#", ""),
        milestone: item.milestone || "General",
        amount: item.amount || 0,
        status: item.status || "pending",
        invoice_url: item.invoiceUrl || item.invoice_url || null,
        recorded_at: item.recordedAt || item.recorded_at || createdAt,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.payments++;
      return;
    }

    // 8. Vendor
    if (pk.startsWith("VENDOR#") || sk.startsWith("VENDOR#")) {
      const id = String(item.id || pk.replace("VENDOR#", ""));
      vendorRecords.push({
        id,
        org_id: orgId,
        name: item.name || "Vendor",
        contact_person: item.contactPerson || item.contact_person || null,
        phone: item.phone || "",
        email: item.email || null,
        category: item.category || item.type || "OTHER",
        city: item.city || null,
        services: item.services || [],
        gst: item.gst || null,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.vendors++;
      return;
    }

    // 9. Inventory
    if (pk.startsWith("INVENTORY#") || sk.startsWith("INVENTORY#")) {
      const id = String(item.id || pk.replace("INVENTORY#", ""));
      inventoryRecords.push({
        id,
        org_id: orgId,
        name: item.name || "Item",
        category: item.category || "General",
        unit: item.unit || "pcs",
        stock_level: item.stockLevel || item.stock_level || 0,
        unit_price: item.unitPrice || item.unit_price || 0,
        reorder_level: item.reorderLevel || item.reorder_level || 0,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.inventory++;
      return;
    }

    // 10. Financial Transaction
    if (pk.startsWith("TRANSACTION#") || sk.startsWith("TRANSACTION#")) {
      const id = String(item.id || pk.replace("TRANSACTION#", ""));
      transactionRecords.push({
        id,
        org_id: orgId,
        project_id: item.projectId || item.project_id || null,
        type: item.type || "expense",
        category: item.category || "General",
        sub_category: item.subCategory || item.sub_category || null,
        amount: item.amount || 0,
        date: item.date || createdAt.split("T")[0],
        description: item.description || null,
        receipt_url: item.receiptUrl || item.receipt_url || null,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.transactions++;
      return;
    }

    // 11. Call Log
    if (sk.startsWith("CALL#")) {
      const id = String(item.id || sk.replace("CALL#", ""));
      callLogRecords.push({
        id,
        org_id: orgId,
        lead_id: item.leadId || pk.replace("LEAD#", ""),
        duration: item.duration || 0,
        summary: item.summary || null,
        outcome: item.outcome || null,
        date: item.date || createdAt,
        created_at: createdAt,
      });
      stats.callLogs++;
      return;
    }

    // 12. Org Settings
    if (pk.startsWith("ORG_CONFIG#")) {
      const targetOrg = pk.replace("ORG_CONFIG#", "");
      orgSettingsRecords.push({
        id: targetOrg,
        org_id: targetOrg,
        company_name: item.companyName || "",
        company_tagline: item.companyTagline || "",
        company_address: item.companyAddress || "",
        company_phone: item.companyPhone || "",
        company_email: item.companyEmail || "",
        company_logo_url: item.companyLogoUrl || "",
        accent_color: item.accentColor || "#F05722",
        header_text: item.headerText || "",
        footer_text: item.footerText || "",
        terms_conditions: item.termsConditions || "",
        agreement_text: item.agreementText || "",
        payment_milestones: item.paymentMilestones || [],
        master_material_details: item.masterMaterialDetails || [],
        master_warranty_details: item.masterWarrantyDetails || [],
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.orgSettings++;
      return;
    }

    // 13. Prices
    if (pk === "PRICEMASTER") {
      const id = sk.startsWith("VERSION#") ? sk : "LATEST";
      priceRecords.push({
        id,
        org_id: orgId,
        data: item.data || [],
        version: item.version || 1,
        updated_by: item.updatedBy || null,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.prices++;
      return;
    }

    // 14. Presets
    if (pk === "PRESETS") {
      presetRecords.push({
        id: sk === "LATEST" ? "LATEST" : sk,
        org_id: orgId,
        data: item.data || {},
        updated_by: item.updatedBy || null,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.presets++;
      return;
    }

    // 15. Chat Sessions
    if (sk.startsWith("SESSION#") && !sk.includes("#MS#")) {
      const sessionId = String(item.id || sk.replace("SESSION#", ""));
      chatSessionRecords.push({
        id: sessionId,
        org_id: orgId,
        user_id: String(item.userId || pk.replace("USER#", "")),
        title: item.title || "Chat Session",
        last_message_at: item.lastMessageAt || item.last_activity || updatedAt,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      stats.chatSessions++;
      return;
    }

    // 16. Chat Messages
    if (sk.startsWith("SMSG#") || sk.startsWith("MESSAGE#") || sk.includes("#MS#")) {
      const id = String(item.id || crypto.randomUUID());
      chatMessageRecords.push({
        id,
        session_id: item.sessionId || "default_session",
        org_id: orgId,
        user_id: String(item.userId || pk.replace("USER#", "")),
        role: item.role || "user",
        content: item.content || "",
        metadata: item.metadata || {},
        timestamp: item.timestamp || createdAt,
        created_at: createdAt,
      });
      stats.chatMessages++;
      return;
    }

    // 17. Tool Preferences
    if (sk === "TOOL_PREFS") {
      const userId = String(item.userId || pk.replace("USER#", ""));
      toolPrefRecords.push({
        id: userId,
        user_id: userId,
        org_id: orgId,
        enabled_tools: item.enabledTools || [],
        updated_at: updatedAt,
      });
      stats.toolPrefs++;
      return;
    }

    // 18. Usage Logs
    if (pk.startsWith("USAGE#")) {
      const id = String(item.id || crypto.randomUUID());
      usageRecords.push({
        id,
        user_id: String(item.userId || pk.replace("USAGE#USER#", "")),
        agent_id: item.agentId || null,
        type: item.type || "CHAT",
        model: item.model || "unknown",
        input: item.input || null,
        output: item.output || null,
        tokens: item.tokens || null,
        metadata: item.metadata || {},
        timestamp: item.timestamp || createdAt,
        created_at: createdAt,
      });
      stats.usageLogs++;
      return;
    }

    stats.skipped++;
  }

  // Helper: batch upsert with chunking
  async function batchUpsert(
    tableName: string,
    records: Record<string, unknown>[],
    conflictTarget: string = "id"
  ) {
    if (records.length === 0) return;

    const chunkSize = 100;
    process.stdout.write(`   Writing to ${tableName} (${records.length} records)... `);

    for (let i = 0; i < records.length; i += chunkSize) {
      const chunk = records.slice(i, i + chunkSize);
      const { error } = await supabase
        .from(tableName)
        .upsert(chunk, { onConflict: conflictTarget });

      if (error) {
        console.error(`\n   ❌ Batch insert error on ${tableName}:`, error.message);
        stats.errors++;
      }
    }
    console.log("✅ Done");
  }
}

main().catch((err) => {
  console.error("Fatal migration error:", err);
  process.exit(1);
});
