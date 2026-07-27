import { NextResponse } from "next/server";
import { eq, and, gte, lte } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions } from "@/lib/db/schema";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const taxYear = parseInt(
    searchParams.get("year") ?? String(new Date().getFullYear()),
    10,
  );

  const yearStart = new Date(`${taxYear}-01-01`);
  const yearEnd = new Date(`${taxYear}-12-31T23:59:59`);

  const txs = await db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, session.user.id),
        gte(transactions.timestamp, yearStart),
        lte(transactions.timestamp, yearEnd),
      ),
    );

  const header =
    "date,type,asset,amount,fiat_value,fiat_currency,source,tx_hash,notes\n";
  const rows = txs
    .map((tx) =>
      [
        tx.timestamp.toISOString(),
        tx.type,
        tx.asset,
        tx.amount,
        tx.fiatValue ?? "",
        tx.fiatCurrency ?? "",
        tx.source,
        tx.txHash ?? "",
        (tx.notes ?? "").replace(/,/g, ";"),
      ].join(","),
    )
    .join("\n");

  return new NextResponse(header + rows, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="transactions-${taxYear}.csv"`,
    },
  });
}
