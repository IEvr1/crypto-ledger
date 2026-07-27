import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { invoices, invoiceLineItems } from "@/lib/db/schema";
import { calculateInvoiceTotals } from "@/lib/invoices/helpers";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: invoiceId } = await params;

  const [invoice] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, invoiceId))
    .limit(1);

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (invoice.status === "sent") {
    await db
      .update(invoices)
      .set({ status: "viewed" })
      .where(eq(invoices.id, invoiceId));
    invoice.status = "viewed";
  }

  const lineItems = await db
    .select()
    .from(invoiceLineItems)
    .where(eq(invoiceLineItems.invoiceId, invoice.id));

  const totals = calculateInvoiceTotals({
    amount: invoice.amount,
    feePercentage: invoice.feePercentage,
    feePayer: invoice.feePayer,
  });

  return NextResponse.json({
    invoice: {
      ...invoice,
      lineItems,
      totals,
    },
  });
}
