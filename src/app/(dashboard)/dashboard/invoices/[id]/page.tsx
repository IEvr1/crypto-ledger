"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";

type InvoiceDetail = {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string | null;
  amount: string;
  currency: string;
  status: string;
  dueDate: string | null;
  walletAddress: string;
  chain: string;
  feePayer: string;
  feePercentage: string;
  paymentTxHash: string | null;
  paidAt: string | null;
  lineItems: Array<{
    description: string;
    quantity: string;
    unitPrice: string;
    total: string;
  }>;
  totals: {
    subtotal: number;
    processingFee: number;
    totalDue: number;
  };
};

export default function InvoiceDetailPage() {
  const params = useParams();
  const t = useTranslations("invoices");
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);

  useEffect(() => {
    fetch(`/api/invoices/${params.id}`)
      .then((r) => r.json())
      .then((d) => setInvoice(d.invoice));
  }, [params.id]);

  async function copyLink() {
    const url = `${window.location.origin}/pay/${params.id}`;
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  }

  async function markSent() {
    const res = await fetch(`/api/invoices/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "sent" }),
    });
    if (res.ok) {
      const d = await res.json();
      setInvoice(d.invoice);
      toast.success("Invoice sent");
    }
  }

  if (!invoice) return <p>Loading...</p>;

  const payUrl = `/pay/${invoice.id}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">
            {invoice.invoiceNumber}
          </h1>
          <p className="text-muted-foreground">{invoice.clientName}</p>
        </div>
        <Badge variant="outline" className="capitalize">
          {invoice.status}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("lineItems")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {invoice.lineItems.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span>
                {item.description} × {item.quantity}
              </span>
              <span>
                {formatCurrency(parseFloat(item.total), invoice.currency)}
              </span>
            </div>
          ))}
          <div className="border-t pt-2 flex justify-between font-medium">
            <span>{t("total")}</span>
            <span>
              {formatCurrency(invoice.totals.totalDue, invoice.currency)}
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button onClick={copyLink}>{t("copyLink")}</Button>
        <Button variant="outline" asChild>
          <Link href={payUrl} target="_blank">
            {t("paymentLink")}
          </Link>
        </Button>
        {invoice.status === "draft" && (
          <Button variant="secondary" onClick={markSent}>
            {t("send")}
          </Button>
        )}
        <Button variant="outline" asChild>
          <a href={`/api/invoices/${invoice.id}/pdf`} target="_blank" rel="noreferrer">
            {t("downloadPdf")}
          </a>
        </Button>
      </div>

      {invoice.paidAt && (
        <p className="text-sm text-muted-foreground">
          Paid {formatDate(invoice.paidAt)} — {invoice.paymentTxHash}
        </p>
      )}
    </div>
  );
}
