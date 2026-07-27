"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";

type Transaction = {
  id: string;
  type: string;
  asset: string;
  amount: string;
  fiatValue: string | null;
  fiatCurrency: string | null;
  source: string;
  timestamp: string;
  notes: string | null;
};

export function TransactionsClient() {
  const t = useTranslations("transactions");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [filterAsset, setFilterAsset] = useState("");
  const [exchange, setExchange] = useState("binance");
  const [manualOpen, setManualOpen] = useState(false);

  async function loadTransactions() {
    const params = new URLSearchParams();
    if (filterType !== "all") params.set("type", filterType);
    if (filterAsset) params.set("asset", filterAsset);
    const res = await fetch(`/api/transactions?${params}`);
    const data = await res.json();
    setTransactions(data.transactions ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadTransactions();
  }, [filterType, filterAsset]);

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("exchange", exchange);

    const res = await fetch("/api/imports", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Import failed");
      return;
    }
    toast.success(t("importSuccess", { count: data.rowsImported }));
    loadTransactions();
  }

  async function handleManualSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      toast.error("Failed to add transaction");
      return;
    }

    toast.success("Transaction added");
    setManualOpen(false);
    loadTransactions();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
        <div className="flex flex-wrap gap-2">
          <div className="flex items-end gap-2">
            <div>
              <Label className="text-xs">{t("exchange")}</Label>
              <Select value={exchange} onValueChange={setExchange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="binance">Binance</SelectItem>
                  <SelectItem value="coinbase">Coinbase</SelectItem>
                  <SelectItem value="kraken">Kraken</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="csv" className="text-xs">
                {t("selectFile")}
              </Label>
              <Input
                id="csv"
                type="file"
                accept=".csv"
                onChange={handleImport}
                className="max-w-xs"
              />
            </div>
          </div>
          <Dialog open={manualOpen} onOpenChange={setManualOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">{t("addManual")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("addManual")}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("type")}</Label>
                  <Select name="type" defaultValue="buy">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["buy", "sell", "swap", "income", "transfer", "staking", "fee"].map(
                        (type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t("asset")}</Label>
                  <Input name="asset" defaultValue="BTC" required />
                </div>
                <div className="space-y-2">
                  <Label>{t("amount")}</Label>
                  <Input name="amount" type="number" step="any" required />
                </div>
                <div className="space-y-2">
                  <Label>{t("fiatValue")}</Label>
                  <Input name="fiatValue" type="number" step="any" />
                </div>
                <div className="space-y-2">
                  <Label>{t("date")}</Label>
                  <Input name="timestamp" type="datetime-local" required />
                </div>
                <div className="space-y-2">
                  <Label>{t("notes")}</Label>
                  <Input name="notes" />
                </div>
                <Button type="submit">{t("title")}</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t("filterType")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allTypes")}</SelectItem>
            {["buy", "sell", "swap", "income", "transfer", "staking", "fee"].map(
              (type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
        <Input
          placeholder={t("filterAsset")}
          value={filterAsset}
          onChange={(e) => setFilterAsset(e.target.value.toUpperCase())}
          className="max-w-xs"
        />
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : transactions.length === 0 ? (
        <p className="text-muted-foreground">No transactions yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("date")}</TableHead>
                <TableHead>{t("type")}</TableHead>
                <TableHead>{t("asset")}</TableHead>
                <TableHead>{t("amount")}</TableHead>
                <TableHead>{t("fiatValue")}</TableHead>
                <TableHead>{t("source")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>{formatDate(tx.timestamp)}</TableCell>
                  <TableCell className="capitalize">{tx.type}</TableCell>
                  <TableCell>{tx.asset}</TableCell>
                  <TableCell>{tx.amount}</TableCell>
                  <TableCell>
                    {tx.fiatValue
                      ? `${tx.fiatValue} ${tx.fiatCurrency ?? "EUR"}`
                      : "—"}
                  </TableCell>
                  <TableCell className="capitalize">{tx.source}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
