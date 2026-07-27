import {
  pgTable,
  text,
  timestamp,
  uuid,
  numeric,
  integer,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const invoiceStatusEnum = pgEnum("invoice_status", [
  "draft",
  "sent",
  "viewed",
  "paid",
  "overdue",
  "cancelled",
]);

export const feePayerEnum = pgEnum("fee_payer", [
  "client",
  "freelancer",
  "split",
]);

export const chainEnum = pgEnum("chain", ["base", "polygon"]);

export const transactionTypeEnum = pgEnum("transaction_type", [
  "buy",
  "sell",
  "swap",
  "income",
  "transfer",
  "staking",
  "fee",
]);

export const transactionSourceEnum = pgEnum("transaction_source", [
  "manual",
  "csv",
  "binance",
  "coinbase",
  "kraken",
  "invoice",
]);

export const costBasisMethodEnum = pgEnum("cost_basis_method", ["fifo"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name"),
  country: text("country").notNull().default("GR"),
  defaultWalletAddress: text("default_wallet_address"),
  locale: text("locale").notNull().default("el"),
  taxYear: integer("tax_year").notNull().default(new Date().getFullYear()),
  costBasisMethod: costBasisMethodEnum("cost_basis_method")
    .notNull()
    .default("fifo"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  invoiceNumber: text("invoice_number").notNull(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email"),
  amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("EUR"),
  status: invoiceStatusEnum("status").notNull().default("draft"),
  dueDate: timestamp("due_date", { withTimezone: true }),
  walletAddress: text("wallet_address").notNull(),
  chain: chainEnum("chain").notNull().default("base"),
  feePayer: feePayerEnum("fee_payer").notNull().default("client"),
  feePercentage: numeric("fee_percentage", { precision: 5, scale: 2 })
    .notNull()
    .default("1.50"),
  paymentTxHash: text("payment_tx_hash"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const invoiceLineItems = pgTable("invoice_line_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  invoiceId: uuid("invoice_id")
    .notNull()
    .references(() => invoices.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  quantity: numeric("quantity", { precision: 18, scale: 4 }).notNull(),
  unitPrice: numeric("unit_price", { precision: 18, scale: 2 }).notNull(),
  total: numeric("total", { precision: 18, scale: 2 }).notNull(),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  source: transactionSourceEnum("source").notNull().default("manual"),
  type: transactionTypeEnum("type").notNull(),
  asset: text("asset").notNull(),
  amount: numeric("amount", { precision: 24, scale: 8 }).notNull(),
  fiatValue: numeric("fiat_value", { precision: 18, scale: 2 }),
  fiatCurrency: text("fiat_currency").default("EUR"),
  fee: numeric("fee", { precision: 18, scale: 8 }),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull(),
  txHash: text("tx_hash"),
  notes: text("notes"),
  invoiceId: uuid("invoice_id").references(() => invoices.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const taxReports = pgTable("tax_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  taxYear: integer("tax_year").notNull(),
  totalGains: numeric("total_gains", { precision: 18, scale: 2 }).notNull(),
  totalLosses: numeric("total_losses", { precision: 18, scale: 2 }).notNull(),
  totalIncome: numeric("total_income", { precision: 18, scale: 2 }).notNull(),
  reportData: jsonb("report_data").notNull(),
  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const exchangeImports = pgTable("exchange_imports", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  exchange: text("exchange").notNull(),
  filename: text("filename").notNull(),
  rowsImported: integer("rows_imported").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  invoices: many(invoices),
  transactions: many(transactions),
  taxReports: many(taxReports),
  exchangeImports: many(exchangeImports),
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  user: one(users, { fields: [invoices.userId], references: [users.id] }),
  lineItems: many(invoiceLineItems),
  transactions: many(transactions),
}));

export const invoiceLineItemsRelations = relations(
  invoiceLineItems,
  ({ one }) => ({
    invoice: one(invoices, {
      fields: [invoiceLineItems.invoiceId],
      references: [invoices.id],
    }),
  }),
);

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, { fields: [transactions.userId], references: [users.id] }),
  invoice: one(invoices, {
    fields: [transactions.invoiceId],
    references: [invoices.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type TaxReport = typeof taxReports.$inferSelect;
