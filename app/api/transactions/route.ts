import { NextResponse } from "next/server";
import { Transaction } from "@/types";
import { writeFile, readFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

// In-memory or file-based mock storage for transactions since we don't have a DB yet
// Usually this would be Prisma or similar
const TRANSACTIONS_PATH = path.join(process.cwd(), "public/data/transactions.json");

async function getTransactions(): Promise<Transaction[]> {
  try {
    const data = await readFile(TRANSACTIONS_PATH, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveTransactions(transactions: Transaction[]) {
  // Ensure the directory exists
  const dir = path.dirname(TRANSACTIONS_PATH);
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
  await writeFile(TRANSACTIONS_PATH, JSON.stringify(transactions, null, 2));
}

export async function GET() {
  const transactions = await getTransactions();
  return NextResponse.json(transactions);
}

export async function POST(req: Request) {
  const data = await req.json();
  const transactions = await getTransactions();

  const newTransaction: Transaction = {
    ...data,
    id: Math.random().toString(36).substring(7),
    createdAt: new Date().toISOString(),
  };

  transactions.push(newTransaction);
  await saveTransactions(transactions);

  return NextResponse.json(newTransaction);
}
