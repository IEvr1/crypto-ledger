"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type LineItem = {
  description: string;
  quantity: string;
  unitPrice: string;
};

export default function NewInvoicePage() {
  const t = useTranslations("invoices");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [dueDate, setDueDate] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [chain, setChain] = useState("base");
  const [feePayer, setFeePayer] = useState("client");
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: "Services", quantity: "1", unitPrice: "1000" },
  ]);

  function updateLineItem(index: number, field: keyof LineItem, value: string) {
    const next = [...lineItems];
    next[index] = { ...next[index], [field]: value };
    setLineItems(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName,
        clientEmail,
        currency,
        dueDate: dueDate || null,
        walletAddress,
        chain,
        feePayer,
        lineItems,
      }),
    });

    setLoading(false);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to create invoice");
      return;
    }

    toast.success("Invoice created");
    router.push(`/dashboard/invoices/${data.invoice.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-3xl font-semibold">{t("new")}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("client")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t("client")}</Label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("dueDate")}</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("lineItems")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {lineItems.map((item, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-3">
                <Input
                  placeholder={t("description")}
                  value={item.description}
                  onChange={(e) =>
                    updateLineItem(i, "description", e.target.value)
                  }
                />
                <Input
                  placeholder={t("quantity")}
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateLineItem(i, "quantity", e.target.value)}
                />
                <Input
                  placeholder={t("unitPrice")}
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateLineItem(i, "unitPrice", e.target.value)
                  }
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setLineItems([
                  ...lineItems,
                  { description: "", quantity: "1", unitPrice: "0" },
                ])
              }
            >
              + Line
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t("wallet")}</Label>
              <Input
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="0x..."
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t("chain")}</Label>
                <Select value={chain} onValueChange={setChain}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="base">Base</SelectItem>
                    <SelectItem value="polygon">Polygon</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("feePayer")}</Label>
                <Select value={feePayer} onValueChange={setFeePayer}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client">{t("feeClient")}</SelectItem>
                    <SelectItem value="freelancer">
                      {t("feeFreelancer")}
                    </SelectItem>
                    <SelectItem value="split">{t("feeSplit")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={loading}>
          Create invoice
        </Button>
      </form>
    </div>
  );
}
