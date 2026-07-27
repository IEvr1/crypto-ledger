"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";

type PayInvoice = {
  id: string;
  invoiceNumber: string;
  clientName: string;
  amount: string;
  currency: string;
  status: string;
  walletAddress: string;
  chain: string;
  feePayer: string;
  lineItems: Array<{ description: string; total: string }>;
  totals: {
    subtotal: number;
    clientFee: number;
    totalDue: number;
  };
};

export default function PayPage() {
  const params = useParams();
  const t = useTranslations("pay");
  const legal = useTranslations("legal");
  const [invoice, setInvoice] = useState<PayInvoice | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/invoices/${params.invoiceId}/public`)
      .then((r) => r.json())
      .then((d) => setInvoice(d.invoice));
  }, [params.invoiceId]);

  async function copyAddress() {
    if (!invoice) return;
    await navigator.clipboard.writeText(invoice.walletAddress);
    setCopied(true);
    toast.success(t("copied"));
    setTimeout(() => setCopied(false), 2000);
  }

  async function mockPay() {
    const res = await fetch(`/api/invoices/${params.invoiceId}/mock-pay`, {
      method: "POST",
    });
    if (res.ok) {
      toast.success("Payment recorded");
      const d = await res.json();
      setInvoice(d.invoice);
    }
  }

  if (!invoice) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,oklch(0.95_0.02_200),var(--background)_50%)] px-4 py-12">
      <div className="mx-auto max-w-lg space-y-6">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">CryptoLedger</p>
          <h1 className="font-display mt-2 text-2xl font-semibold">
            {t("title")}
          </h1>
          <p className="text-muted-foreground">{invoice.invoiceNumber}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{invoice.clientName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {invoice.lineItems.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{item.description}</span>
                <span>
                  {formatCurrency(parseFloat(item.total), invoice.currency)}
                </span>
              </div>
            ))}
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{t("processingFee")}</span>
              <span>
                {formatCurrency(invoice.totals.clientFee, invoice.currency)}
              </span>
            </div>
            <div className="flex justify-between border-t pt-3 font-semibold">
              <span>{t("totalDue")}</span>
              <span>
                {formatCurrency(invoice.totals.totalDue, invoice.currency)} USDC
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col items-center gap-4 pt-6">
            <QRCodeSVG value={invoice.walletAddress} size={180} />
            <p className="break-all text-center font-mono text-xs">
              {invoice.walletAddress}
            </p>
            <p className="text-sm capitalize text-muted-foreground">
              {invoice.chain} · USDC
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Button className="flex-1" onClick={copyAddress}>
                {copied ? t("copied") : t("copyAddress")}
              </Button>
              <Button
                className="flex-1"
                variant="outline"
                onClick={() => setCardOpen(true)}
              >
                {t("payWithCard")}
              </Button>
            </div>
            {invoice.status !== "paid" && (
              <Button variant="secondary" size="sm" onClick={mockPay}>
                {t("mockPay")}
              </Button>
            )}
            {invoice.status === "paid" && (
              <p className="text-sm font-medium text-emerald-600">Paid ✓</p>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          {t("nonCustodial")} {legal("notPaymentInstitution")}
        </p>
      </div>

      <Dialog open={cardOpen} onOpenChange={setCardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("moonpayTitle")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{t("moonpayDesc")}</p>
          <div className="rounded-lg bg-muted p-4 text-sm">
            <div className="flex justify-between">
              <span>{t("processingFee")}</span>
              <span>
                {formatCurrency(invoice.totals.clientFee, invoice.currency)}
              </span>
            </div>
            <div className="mt-2 flex justify-between font-medium">
              <span>{t("totalDue")}</span>
              <span>
                {formatCurrency(invoice.totals.totalDue, invoice.currency)}
              </span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
