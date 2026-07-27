import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { FifoResult } from "@/lib/tax/fifo";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica" },
  title: { fontSize: 18, marginBottom: 8, fontWeight: "bold" },
  subtitle: { fontSize: 12, marginBottom: 16, color: "#444" },
  section: { marginBottom: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  label: { color: "#666" },
  value: { fontWeight: "bold" },
  disclaimer: {
    marginTop: 24,
    padding: 12,
    backgroundColor: "#f5f5f5",
    fontSize: 8,
    color: "#555",
  },
  hr: { borderBottom: "1px solid #ddd", marginVertical: 12 },
});

type TaxReportPdfProps = {
  taxYear: number;
  locale: "el" | "en";
  result: FifoResult;
  userName: string;
};

const labels = {
  el: {
    title: "Αναφορά φόρου Crypto",
    gains: "Κέρδη",
    losses: "Ζημίες",
    income: "Εισόδημα",
    net: "Καθαρό αποτέλεσμα",
    dac8: "DAC8 Disclaimer: Δεν αποτελεί φορολογική συμβουλή. Συμβουλευτείτε λογιστή.",
    notAdvice: "Δεν αποτελεί φορολογική, νομική ή χρηματοοικονομική συμβουλή.",
  },
  en: {
    title: "Crypto Tax Report",
    gains: "Gains",
    losses: "Losses",
    income: "Income",
    net: "Net result",
    dac8: "DAC8 Disclaimer: Not tax advice. Consult your accountant.",
    notAdvice: "Not tax, legal, or financial advice.",
  },
};

export function TaxReportDocument({
  taxYear,
  locale,
  result,
  userName,
}: TaxReportPdfProps) {
  const t = labels[locale];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{t.title}</Text>
        <Text style={styles.subtitle}>
          {userName} — {taxYear} — FIFO
        </Text>
        <View style={styles.hr} />
        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.label}>{t.gains}</Text>
            <Text style={styles.value}>€{result.totalGains.toFixed(2)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>{t.losses}</Text>
            <Text style={styles.value}>€{result.totalLosses.toFixed(2)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>{t.income}</Text>
            <Text style={styles.value}>€{result.totalIncome.toFixed(2)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>{t.net}</Text>
            <Text style={styles.value}>€{result.netResult.toFixed(2)}</Text>
          </View>
        </View>
        <View style={styles.disclaimer}>
          <Text>{t.dac8}</Text>
          <Text>{t.notAdvice}</Text>
        </View>
      </Page>
    </Document>
  );
}

type InvoicePdfProps = {
  invoiceNumber: string;
  clientName: string;
  amount: string;
  currency: string;
  dueDate: string | null;
  lineItems: Array<{
    description: string;
    quantity: string;
    unitPrice: string;
    total: string;
  }>;
  walletAddress: string;
  chain: string;
};

export function InvoiceDocument({
  invoiceNumber,
  clientName,
  amount,
  currency,
  dueDate,
  lineItems,
  walletAddress,
  chain,
}: InvoicePdfProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Invoice {invoiceNumber}</Text>
        <Text style={styles.subtitle}>Client: {clientName}</Text>
        {dueDate && <Text>Due: {dueDate}</Text>}
        <View style={styles.hr} />
        {lineItems.map((item, i) => (
          <View key={i} style={styles.row}>
            <Text>
              {item.description} x{item.quantity}
            </Text>
            <Text>
              {item.total} {currency}
            </Text>
          </View>
        ))}
        <View style={styles.hr} />
        <View style={styles.row}>
          <Text style={styles.value}>Total</Text>
          <Text style={styles.value}>
            {amount} {currency}
          </Text>
        </View>
        <View style={styles.disclaimer}>
          <Text>Pay USDC to: {walletAddress}</Text>
          <Text>Network: {chain}</Text>
          <Text>Non-custodial: funds go directly to freelancer wallet.</Text>
        </View>
      </Page>
    </Document>
  );
}
