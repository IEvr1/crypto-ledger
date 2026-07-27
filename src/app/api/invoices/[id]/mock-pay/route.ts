import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { invoices } from "@/lib/db/schema";
import {
  calculateInvoiceTotals,
  markInvoicePaid,
} from "@/lib/invoices/helpers";
import { generateMockTxHash } from "@/lib/blockchain/detect-payment";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const [invoice] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, id))
    .limit(1);

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (invoice.status === "paid") {
    const totals = calculateInvoiceTotals({
      amount: invoice.amount,
      feePercentage: invoice.feePercentage,
      feePayer: invoice.feePayer,
    });
    return NextResponse.json({ invoice: { ...invoice, totals } });
  }

  const totals = calculateInvoiceTotals({
    amount: invoice.amount,
    feePercentage: invoice.feePercentage,
    feePayer: invoice.feePayer,
  });

  const txHash = generateMockTxHash();

  await markInvoicePaid({
    invoiceId: invoice.id,
    userId: invoice.userId,
    txHash,
    amount: totals.totalDue,
    currency: invoice.currency,
  });

  const [updated] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, id))
    .limit(1);

  return NextResponse.json({
    invoice: { ...updated, totals },
  });
}
