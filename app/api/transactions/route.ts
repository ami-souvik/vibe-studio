import { NextResponse } from "next/server";
import { supabase } from "@/lib/db/supabase";
import { transactionSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    let query = supabase
      .from("transactions")
      .select("*")
      .eq("org_id", orgId)
      .order("date", { ascending: false });

    if (projectId) query = query.eq("project_id", projectId);

    const { data, error } = await query;
    if (error) {
      console.error("GET Transactions Supabase error:", error);
      return new Response("Failed to fetch transactions", { status: 500 });
    }

    const items = (data || []).map((item) => ({
      ...item,
      projectId: item.project_id,
      subCategory: item.sub_category,
      receiptUrl: item.receipt_url,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return NextResponse.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Transactions error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = transactionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newTx = {
      id,
      org_id: orgId,
      project_id: data.projectId || null,
      type: data.type,
      category: data.category,
      sub_category: data.subCategory || null,
      amount: data.amount,
      date: data.date,
      description: data.description || null,
      receipt_url: data.receiptUrl || null,
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("transactions").insert(newTx);
    if (error) {
      console.error("POST Transaction Supabase error:", error);
      return new Response("Failed to record transaction", { status: 500 });
    }

    return NextResponse.json({
      ...newTx,
      projectId: newTx.project_id,
      subCategory: newTx.sub_category,
      receiptUrl: newTx.receipt_url,
      createdAt: newTx.created_at,
      updatedAt: newTx.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Transaction error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
