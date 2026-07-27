import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/lib/db/schema";

const { users, transactions, invoices, invoiceLineItems } = schema;

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required");
  }

  const client = postgres(connectionString, { max: 1 });
  const db = drizzle(client, { schema });

  const passwordHash = await bcrypt.hash("demo12345", 12);

  const [user] = await db
    .insert(users)
    .values({
      email: "demo@cryptoledger.gr",
      passwordHash,
      name: "Demo Freelancer",
      country: "GR",
      defaultWalletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
      locale: "el",
      taxYear: new Date().getFullYear(),
    })
    .onConflictDoNothing()
    .returning();

  const demoUser =
    user ??
    (
      await db
        .select()
        .from(users)
        .where(eq(users.email, "demo@cryptoledger.gr"))
        .limit(1)
    )[0];

  if (!demoUser) {
    throw new Error("Failed to create demo user");
  }

  const existingTxs = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, demoUser.id))
    .limit(1);

  if (existingTxs.length === 0) {
    await db.insert(transactions).values([
      {
        userId: demoUser.id,
        source: "manual",
        type: "buy",
        asset: "BTC",
        amount: "0.05",
        fiatValue: "2000",
        fiatCurrency: "EUR",
        timestamp: new Date(`${new Date().getFullYear()}-03-15`),
        notes: "Demo buy",
      },
      {
        userId: demoUser.id,
        source: "manual",
        type: "sell",
        asset: "BTC",
        amount: "0.02",
        fiatValue: "900",
        fiatCurrency: "EUR",
        timestamp: new Date(`${new Date().getFullYear()}-08-20`),
        notes: "Demo sell",
      },
      {
        userId: demoUser.id,
        source: "manual",
        type: "income",
        asset: "USDC",
        amount: "1500",
        fiatValue: "1500",
        fiatCurrency: "EUR",
        timestamp: new Date(`${new Date().getFullYear()}-06-01`),
        notes: "Freelance payment",
      },
    ]);
  }

  const existingInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, demoUser.id))
    .limit(1);

  if (existingInvoices.length === 0) {
    const [invoice] = await db
      .insert(invoices)
      .values({
        userId: demoUser.id,
        invoiceNumber: `INV-${new Date().getFullYear()}-DEMO-001`,
        clientName: "Acme Corp",
        clientEmail: "billing@acme.example",
        amount: "2500",
        currency: "EUR",
        status: "sent",
        dueDate: new Date(Date.now() + 14 * 86400000),
        walletAddress:
          demoUser.defaultWalletAddress ??
          "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
        chain: "base",
        feePayer: "client",
      })
      .returning();

    await db.insert(invoiceLineItems).values({
      invoiceId: invoice.id,
      description: "Web development services",
      quantity: "1",
      unitPrice: "2500",
      total: "2500",
    });
  }

  console.log("Seed complete.");
  console.log("Demo login: demo@cryptoledger.gr / demo12345");
  await client.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
