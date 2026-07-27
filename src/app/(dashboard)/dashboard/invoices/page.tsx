import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoices } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function InvoicesPage() {
  const session = await auth();
  const t = await getTranslations("invoices");

  const list = await db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, session!.user!.id))
    .orderBy(desc(invoices.createdAt));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
        <Button asChild>
          <Link href="/dashboard/invoices/new">{t("new")}</Link>
        </Button>
      </div>

      {list.length === 0 ? (
        <p className="text-muted-foreground">No invoices yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("number")}</TableHead>
                <TableHead>{t("client")}</TableHead>
                <TableHead>{t("amount")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead>{t("dueDate")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/invoices/${inv.id}`}
                      className="text-primary hover:underline"
                    >
                      {inv.invoiceNumber}
                    </Link>
                  </TableCell>
                  <TableCell>{inv.clientName}</TableCell>
                  <TableCell>
                    {formatCurrency(parseFloat(inv.amount), inv.currency)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {inv.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {inv.dueDate ? formatDate(inv.dueDate) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
