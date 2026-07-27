import type { Invoice } from "@/lib/db/schema";

export function calculateInvoiceTotals(invoice: {
  amount: string;
  feePercentage: string;
  feePayer: "client" | "freelancer" | "split";
}) {
  const subtotal = parseFloat(invoice.amount);
  const feeRate = parseFloat(invoice.feePercentage) / 100;
  const processingFee = subtotal * feeRate;

  let clientFee = 0;
  let freelancerFee = 0;

  switch (invoice.feePayer) {
    case "client":
      clientFee = processingFee;
      break;
    case "freelancer":
      freelancerFee = processingFee;
      break;
    case "split":
      clientFee = processingFee / 2;
      freelancerFee = processingFee / 2;
      break;
  }

  const totalDue = subtotal + clientFee;
  const freelancerReceives = subtotal - freelancerFee;

  return {
    subtotal,
    processingFee,
    clientFee,
    freelancerFee,
    totalDue,
    freelancerReceives,
  };
}

export function getInvoiceStatusLabel(status: Invoice["status"]): string {
  const labels: Record<Invoice["status"], string> = {
    draft: "Draft",
    sent: "Sent",
    viewed: "Viewed",
    paid: "Paid",
    overdue: "Overdue",
    cancelled: "Cancelled",
  };
  return labels[status];
}

export async function generateInvoiceNumber(userId: string): Promise<string> {
  const year = new Date().getFullYear();
  const suffix = userId.slice(0, 4).toUpperCase();
  const seq = Date.now().toString().slice(-6);
  return `INV-${year}-${suffix}-${seq}`;
}

export async function markInvoicePaid(params: {
  invoiceId: string;
  userId: string;
  txHash: string;
  amount: number;
  currency: string;
}) {
  const { db } = await import("@/lib/db");
  const { invoices, transactions } = await import("@/lib/db/schema");
  const { eq } = await import("drizzle-orm");

  const now = new Date();

  await db
    .update(invoices)
    .set({
      status: "paid",
      paymentTxHash: params.txHash,
      paidAt: now,
    })
    .where(eq(invoices.id, params.invoiceId));

  await db.insert(transactions).values({
    userId: params.userId,
    source: "invoice",
    type: "income",
    asset: "USDC",
    amount: String(params.amount),
    fiatValue: String(params.amount),
    fiatCurrency: params.currency,
    timestamp: now,
    txHash: params.txHash,
    invoiceId: params.invoiceId,
    notes: "Auto-synced from paid invoice",
  });
}
