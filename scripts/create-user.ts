import { loadEnvConfig } from "@next/env";

// Load environment variables from .env / .env.local
loadEnvConfig(process.cwd());

import { createClient } from "@supabase/supabase-js";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error(
      "❌ Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env"
    );
    process.exit(1);
  }

  const username = process.argv[2] || "saradindu";
  const password = process.argv[3] || "Reflect@1234";
  const orgId = process.argv[4] || "ea1f8267-e027-4350-a4e1-507d4003222b";
  const role = process.argv[5] || "ADMIN";
  const email = process.argv[6] || `${username}@reflect.local`;
  const name = process.argv[7] || "Saradindu";

  console.log("==============================================================");
  console.log("👤 Studio SaaS User Creation Tool");
  console.log("==============================================================");
  console.log(`Username:  ${username}`);
  console.log(`Email:     ${email}`);
  console.log(`Org ID:    ${orgId}`);
  console.log(`Role:      ${role}`);
  console.log(`Supabase:  ${supabaseUrl}`);
  console.log("==============================================================\n");

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const now = new Date().toISOString();
  const hashedPassword = await hashPassword(password);

  // Check if user already exists
  const { data: existingUser } = await supabase
    .from("user")
    .select("id")
    .or(`username.eq.${username},email.eq.${email}`)
    .maybeSingle();

  const userId = existingUser?.id || `usr_${randomUUID().replace(/-/g, "").slice(0, 16)}`;

  // 1. Upsert User
  const { error: userError } = await supabase.from("user").upsert({
    id: userId,
    name,
    email,
    emailVerified: true,
    username,
    displayUsername: username,
    role,
    org_id: orgId,
    org_name: "Reflect",
    updatedAt: now,
    ...(existingUser ? {} : { createdAt: now }),
  });

  if (userError) {
    console.error("❌ Error upserting into 'user' table:", userError);
    process.exit(1);
  }

  // 2. Upsert Credential Account
  const { error: accountError } = await supabase.from("account").upsert({
    id: `acc_${userId}`,
    userId,
    accountId: userId,
    providerId: "credential",
    password: hashedPassword,
    updatedAt: now,
    createdAt: now,
  });

  if (accountError) {
    console.error("❌ Error upserting into 'account' table:", accountError);
    process.exit(1);
  }

  // 3. Ensure Organization Settings exist
  const { error: orgError } = await supabase.from("organization_settings").upsert(
    {
      id: orgId,
      org_id: orgId,
      company_name: "Reflect",
      created_at: now,
      updated_at: now,
    },
    { onConflict: "org_id" }
  );

  if (orgError) {
    console.warn("⚠️ Warning creating organization settings (non-fatal):", orgError.message);
  }

  console.log("✅ User created successfully!");
  console.log("\n🎉 You can now log in at /login with:");
  console.log(`   Username: ${username}`);
  console.log(`   Password: ${password}\n`);
}

main().catch((err) => {
  console.error("❌ Unexpected error:", err);
  process.exit(1);
});
