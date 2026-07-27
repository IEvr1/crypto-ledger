import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions, taxReports, users } from "@/lib/db/schema";
import { calculateFifo } from "@/lib/tax/fifo";

async function getTaxSummary(userId: string, taxYear: number) {
  const userTxs = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId));

  const fifoInput = userTxs.map((tx) => ({
    id: tx.id,
    type: tx.type,
    asset: tx.asset,
    amount: parseFloat(tx.amount),
    fiatValue: tx.fiatValue ? parseFloat(tx.fiatValue) : null,
    fiatCurrency: tx.fiatCurrency,
    fee: tx.fee ? parseFloat(tx.fee) : null,
    timestamp: tx.timestamp,
  }));

  return calculateFifo(fifoInput, taxYear);
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  const taxYear = yearParam
    ? parseInt(yearParam, 10)
    : user?.taxYear ?? new Date().getFullYear();

  const summary = await getTaxSummary(session.user.id, taxYear);
  return NextResponse.json({ summary, taxYear });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const taxYear = body.taxYear ?? new Date().getFullYear();
    const summary = await getTaxSummary(session.user.id, taxYear);

    const [report] = await db
      .insert(taxReports)
      .values({
        userId: session.user.id,
        taxYear,
        totalGains: String(summary.totalGains),
        totalLosses: String(summary.totalLosses),
        totalIncome: String(summary.totalIncome),
        reportData: summary,
      })
      .returning();

    return NextResponse.json({ report, summary });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to generate" }, { status: 500 });
  }
}
