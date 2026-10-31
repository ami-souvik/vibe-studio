import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/db/supabase";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const { username } = await req.json();

  if (!username) {
    return NextResponse.json({ error: "Username is required" }, { status: 400 });
  }

  try {
    // Look up user by username or email
    const { data: user } = await supabase
      .from("user")
      .select("id, email, username")
      .or(`username.eq.${username},email.eq.${username}`)
      .maybeSingle();

    if (!user) {
      // Don't reveal whether user exists for security
      return NextResponse.json({ success: true });
    }

    // Generate 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 mins

    // Save in verification table
    await supabase.from("verification").insert({
      id: crypto.randomUUID(),
      identifier: `reset:${user.username || user.email}`,
      value: code,
      expiresAt: expiresAt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const error = err as { message?: string };
    return NextResponse.json(
      { error: error.message || "Failed to send reset code" },
      { status: 500 }
    );
  }
}
