# CryptoLedger

Non-custodial crypto invoicing and EU tax reporting for freelancers in Greece/EU.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- PostgreSQL + Drizzle ORM
- Auth.js (email/password)
- next-intl (Greek default, English toggle)
- @react-pdf/renderer for PDF exports
- viem for on-chain payment detection (mock pay without Alchemy key)

## Quick start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

### 3. Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and set `AUTH_SECRET` to a random string (32+ chars).

### 4. Database migrate & seed

```bash
pnpm db:push
pnpm db:seed
```

### 5. Run dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo account:** `demo@cryptoledger.gr` / `demo12345`

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build |
| `pnpm db:push` | Push schema to DB |
| `pnpm db:generate` | Generate migrations |
| `pnpm db:studio` | Drizzle Studio |
| `pnpm db:seed` | Seed demo data |

## Features (Phase 1)

### Tax module
- CSV import (Binance, Coinbase, Kraken)
- Manual transaction entry
- FIFO cost basis calculator
- Tax dashboard + PDF report (Greek/English)
- Accountant CSV export
- DAC8 disclaimer

### Invoicing module
- Create invoices with USDC wallet address
- Public payment page `/pay/[invoiceId]`
- QR code + copy address
- MoonPay stub modal (card on-ramp coming soon)
- Mock on-chain payment detection
- Auto-sync paid invoice → income transaction

## Regulatory notes

- **Non-custodial only** — never holds or transfers user funds
- Clients pay directly to freelancer wallet on-chain
- Not tax advice, not a payment institution, not financial advice

## Environment variables

See [.env.example](.env.example)

## Sample CSV

Import test file: `public/samples/binance-sample.csv`
