import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoices, invoiceLineItems } from "@/lib/db/schema";
import { calculateInvoiceTotals } from "@/lib/invoices/helpers";

async function getInvoiceWithDetails(id: string, userId?: string) {
  const conditions = [eq(invoices.id, id)];
  if (userId) conditions.push(eq(invoices.userId, userId));

  const [invoice] = await db
    .select()
    .from(invoices)
    .where(and(...conditions))
    .limit(1);

  if (!invoice) return null;

  const lineItems = await db
    .select()
    .from(invoiceLineItems)
    .where(eq(invoiceLineItems.invoiceId, invoice.id));

  const totals = calculateInvoiceTotals({
    amount: invoice.amount,
    feePercentage: invoice.feePercentage,
    feePayer: invoice.feePayer,
  });

  return { ...invoice, lineItems, totals };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const invoice = await getInvoiceWithDetails(id, session.user.id);
  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ invoice });
}

const patchSchema = z.object({
  status: z
    .enum(["draft", "sent", "viewed", "paid", "overdue", "cancelled"])
    .optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const [updated] = await db
    .update(invoices)
    .set(parsed.data)
    .where(and(eq(invoices.id, id), eq(invoices.userId, session.user.id)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const invoice = await getInvoiceWithDetails(id, session.user.id);
  return NextResponse.json({ invoice });
}
