import { eq, desc, and, gte, lte } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions, invoices, users } from "@/lib/db/schema";
import { calculateFifo } from "@/lib/tax/fifo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth();
  const t = await getTranslations("dashboard");
  const userId = session!.user!.id;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const taxYear = user?.taxYear ?? new Date().getFullYear();
  const yearStart = new Date(`${taxYear}-01-01`);
  const yearEnd = new Date(`${taxYear}-12-31T23:59:59`);

  const userTxs = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId));

  const fifoInput = userTxs.map((tx) => ({
    id: tx.id,
    type: tx.type,
    asset: tx.asset,
    amount: parseFloat(tx.amount),
    fiatValue: tx.fiatValue ? parseFloat(tx.fiatValue) : null,
    fiatCurrency: tx.fiatCurrency,
    fee: tx.fee ? parseFloat(tx.fee) : null,
    timestamp: tx.timestamp,
  }));

  const result = calculateFifo(fifoInput, taxYear);

  const recentTxs = await db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        gte(transactions.timestamp, yearStart),
        lte(transactions.timestamp, yearEnd),
      ),
    )
    .orderBy(desc(transactions.timestamp))
    .limit(5);

  const recentInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.createdAt))
    .limit(5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">
          {t("welcome")}, {user?.name ?? session?.user?.email}
        </h1>
        <p className="text-muted-foreground">
          {t("taxYear")}: {taxYear}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("totalGains")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-emerald-600">
              {formatCurrency(result.totalGains, "EUR")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("totalLosses")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-red-600">
              {formatCurrency(result.totalLosses, "EUR")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("totalIncome")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(result.totalIncome, "EUR")}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium">{t("recentTransactions")}</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/transactions">View all</Link>
            </Button>
          </div>
          {recentTxs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No transactions yet.</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {recentTxs.map((tx) => (
                <li key={tx.id} className="flex justify-between px-4 py-3 text-sm">
                  <span>
                    {tx.type.toUpperCase()} {tx.asset}
                  </span>
                  <span className="text-muted-foreground">
                    {formatDate(tx.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium">{t("recentInvoices")}</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/invoices">View all</Link>
            </Button>
          </div>
          {recentInvoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invoices yet.</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {recentInvoices.map((inv) => (
                <li key={inv.id} className="flex justify-between px-4 py-3 text-sm">
                  <Link
                    href={`/dashboard/invoices/${inv.id}`}
                    className="hover:text-primary"
                  >
                    {inv.invoiceNumber} — {inv.clientName}
                  </Link>
                  <span className="capitalize text-muted-foreground">
                    {inv.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
