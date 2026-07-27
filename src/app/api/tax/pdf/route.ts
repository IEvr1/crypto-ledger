import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { renderToBuffer } from "@react-pdf/renderer";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions, users } from "@/lib/db/schema";
import { calculateFifo } from "@/lib/tax/fifo";
import { TaxReportDocument } from "@/lib/pdf/documents";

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

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  const userTxs = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, session.user.id));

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

  const result = calculateFifo(fifoInput, taxYear);
  const locale = (user?.locale === "en" ? "en" : "el") as "el" | "en";

  const buffer = await renderToBuffer(
    TaxReportDocument({
      taxYear,
      locale,
      result,
      userName: user?.name ?? user?.email ?? "User",
    }),
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tax-report-${taxYear}.pdf"`,
    },
  });
}
