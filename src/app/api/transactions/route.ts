import { NextResponse } from "next/server";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions } from "@/lib/db/schema";

const createSchema = z.object({
  type: z.enum([
    "buy",
    "sell",
    "swap",
    "income",
    "transfer",
    "staking",
    "fee",
  ]),
  asset: z.string().min(1),
  amount: z.coerce.number().positive(),
  fiatValue: z.coerce.number().optional(),
  fiatCurrency: z.string().optional(),
  fee: z.coerce.number().optional(),
  timestamp: z.string(),
  notes: z.string().optional(),
  txHash: z.string().optional(),
});

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const asset = searchParams.get("asset");

  const conditions = [eq(transactions.userId, session.user.id)];
  if (type) {
    conditions.push(eq(transactions.type, type as typeof transactions.type.enumValues[number]));
  }
  if (asset) {
    conditions.push(eq(transactions.asset, asset.toUpperCase()));
  }

  const list = await db
    .select()
    .from(transactions)
    .where(and(...conditions))
    .orderBy(desc(transactions.timestamp));

  return NextResponse.json({ transactions: list });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const data = parsed.data;
    const [tx] = await db
      .insert(transactions)
      .values({
        userId: session.user.id,
        source: "manual",
        type: data.type,
        asset: data.asset.toUpperCase(),
        amount: String(data.amount),
        fiatValue: data.fiatValue != null ? String(data.fiatValue) : null,
        fiatCurrency: data.fiatCurrency ?? "EUR",
        fee: data.fee != null ? String(data.fee) : null,
        timestamp: new Date(data.timestamp),
        notes: data.notes ?? null,
        txHash: data.txHash ?? null,
      })
      .returning();

    return NextResponse.json({ transaction: tx }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}
