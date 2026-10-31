import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/db/supabase";
import { hashPassword } from "better-auth/crypto";

export async function POST(req: NextRequest) {
  const { username, code, newPassword } = await req.json();

  if (!username || !code || !newPassword) {
    return NextResponse.json(
      { error: "Username, code, and new password are required" },
      { status: 400 }
    );
  }

  if (newPassword.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  try {
    // 1. Verify code in verification table
    const { data: verification } = await supabase
      .from("verification")
      .select("*")
      .eq("identifier", `reset:${username}`)
      .eq("value", code)
      .gt("expiresAt", new Date().toISOString())
      .order("createdAt", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!verification) {
      return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
    }

    // 2. Find user
    const { data: user } = await supabase
      .from("user")
      .select("id")
      .or(`username.eq.${username},email.eq.${username}`)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 3. Hash password using Better Auth's password hasher
    const hashedPassword = await hashPassword(newPassword);

    // 4. Update password in account table
    await supabase
      .from("account")
      .update({
        password: hashedPassword,
        updatedAt: new Date().toISOString(),
      })
      .eq("userId", user.id)
      .eq("providerId", "credential");

    // 5. Clean up verification code
    await supabase.from("verification").delete().eq("id", verification.id);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const error = err as { message?: string };
    return NextResponse.json(
      { error: error.message || "Failed to reset password" },
      { status: 500 }
    );
  }
}
