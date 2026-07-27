import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions, exchangeImports } from "@/lib/db/schema";
import { parseExchangeCsv } from "@/lib/tax/importers";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const exchange = (formData.get("exchange") as string) ?? "binance";

    if (!file) {
      return NextResponse.json({ error: "No file" }, { status: 400 });
    }

    const csvContent = await file.text();
    const parsed = parseExchangeCsv(exchange, csvContent);

    if (parsed.length === 0) {
      return NextResponse.json(
        { error: "No valid rows found in CSV" },
        { status: 400 },
      );
    }

    const source = exchange as "binance" | "coinbase" | "kraken";

    const inserted = await db
      .insert(transactions)
      .values(
        parsed.map((tx) => ({
          userId: session.user!.id,
          source,
          type: tx.type,
          asset: tx.asset,
          amount: String(tx.amount),
          fiatValue: tx.fiatValue != null ? String(tx.fiatValue) : null,
          fiatCurrency: tx.fiatCurrency,
          fee: tx.fee != null ? String(tx.fee) : null,
          timestamp: tx.timestamp,
          txHash: tx.txHash,
          notes: tx.notes,
        })),
      )
      .returning();

    await db.insert(exchangeImports).values({
      userId: session.user.id,
      exchange,
      filename: file.name,
      rowsImported: inserted.length,
    });

    return NextResponse.json({ rowsImported: inserted.length });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Import failed" }, { status: 500 });
  }
}
