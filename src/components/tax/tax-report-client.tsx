"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";

type TaxSummary = {
  totalGains: number;
  totalLosses: number;
  totalIncome: number;
  netResult: number;
};

export function TaxReportClient() {
  const t = useTranslations("tax");
  const [taxYear, setTaxYear] = useState(new Date().getFullYear());
  const [summary, setSummary] = useState<TaxSummary | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadSummary() {
    const res = await fetch(`/api/tax?year=${taxYear}`);
    const data = await res.json();
    setSummary(data.summary ?? null);
  }

  useEffect(() => {
    loadSummary();
  }, [taxYear]);

  async function generateReport() {
    setLoading(true);
    const res = await fetch("/api/tax", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taxYear }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error("Failed to generate report");
      return;
    }
    toast.success(t("reportGenerated"));
    loadSummary();
  }

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
        <Select
          value={String(taxYear)}
          onValueChange={(v) => setTaxYear(parseInt(v, 10))}
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">
                {t("gains")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-semibold">
                {formatCurrency(summary.totalGains, "EUR")}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">
                {t("losses")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-semibold">
                {formatCurrency(summary.totalLosses, "EUR")}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">
                {t("income")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-semibold">
                {formatCurrency(summary.totalIncome, "EUR")}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">
                {t("netResult")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-semibold">
                {formatCurrency(summary.netResult, "EUR")}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button onClick={generateReport} disabled={loading}>
          {t("generate")}
        </Button>
        <Button variant="outline" asChild>
          <a href={`/api/tax/pdf?year=${taxYear}`} target="_blank" rel="noreferrer">
            {t("downloadPdf")}
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href={`/api/tax/csv?year=${taxYear}`} download>
            {t("exportCsv")}
          </a>
        </Button>
      </div>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-base">{t("dac8Title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{t("dac8Text")}</p>
        </CardContent>
      </Card>
    </div>
  );
}
