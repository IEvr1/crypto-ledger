import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoices, invoiceLineItems, users } from "@/lib/db/schema";
import {
  calculateInvoiceTotals,
  generateInvoiceNumber,
} from "@/lib/invoices/helpers";

const createSchema = z.object({
  clientName: z.string().min(1),
  clientEmail: z.string().email().optional().or(z.literal("")),
  currency: z.enum(["EUR", "USD"]).default("EUR"),
  dueDate: z.string().nullable().optional(),
  walletAddress: z.string().min(10),
  chain: z.enum(["base", "polygon"]).default("base"),
  feePayer: z.enum(["client", "freelancer", "split"]).default("client"),
  feePercentage: z.coerce.number().optional(),
  lineItems: z
    .array(
      z.object({
        description: z.string().min(1),
        quantity: z.coerce.number().positive(),
        unitPrice: z.coerce.number().nonnegative(),
      }),
    )
    .min(1),
});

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
    const subtotal = data.lineItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    const invoiceNumber = await generateInvoiceNumber(session.user.id);

    const [invoice] = await db
      .insert(invoices)
      .values({
        userId: session.user.id,
        invoiceNumber,
        clientName: data.clientName,
        clientEmail: data.clientEmail || null,
        amount: String(subtotal),
        currency: data.currency,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        walletAddress: data.walletAddress,
        chain: data.chain,
        feePayer: data.feePayer,
        feePercentage: String(data.feePercentage ?? 1.5),
        status: "draft",
      })
      .returning();

    const lineItems = await db
      .insert(invoiceLineItems)
      .values(
        data.lineItems.map((item) => ({
          invoiceId: invoice.id,
          description: item.description,
          quantity: String(item.quantity),
          unitPrice: String(item.unitPrice),
          total: String(item.quantity * item.unitPrice),
        })),
      )
      .returning();

    const totals = calculateInvoiceTotals({
      amount: invoice.amount,
      feePercentage: invoice.feePercentage,
      feePayer: invoice.feePayer,
    });

    return NextResponse.json(
      { invoice: { ...invoice, lineItems, totals } },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const list = await db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, session.user.id));

  return NextResponse.json({ invoices: list });
}
