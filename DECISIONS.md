# CryptoLedger — Decisions & Steps

## Decisions (locked)

- Auth: Auth.js (email/password)
- DB: PostgreSQL + Drizzle
- i18n: Greek default, English toggle
- PDF: @react-pdf/renderer
- Payments: non-custodial only (no custody/escrow)
- On-chain: Base + Polygon USDC; mock pay if no Alchemy key
- Package manager: pnpm

## Implement (in order)

1. Scaffold Next.js + Tailwind + shadcn + Docker Postgres
2. Read `node_modules/next/dist/docs/` before app routes
3. Schema + migrations + seed
4. Auth (login/register) + protect `/dashboard`
5. i18n (el/en) + dashboard sidebar
6. Tax: CSV import → transactions → FIFO → PDF/CSV export
7. Invoices: CRUD → `/pay/[id]` → mock pay → income sync
8. Landing + privacy/terms + README

## Test after each step

1. `pnpm dev` starts with no errors
2. Register → login → open `/dashboard`
3. Import sample Binance CSV → see transactions → generate tax PDF
4. Create invoice → open `/pay/[id]` → mock pay → status PAID + income tx
5. Toggle Greek/English + dark mode; check mobile (~375px)

## Do not build (MVP)

- Custodial wallets, live MoonPay, fiat off-ramp, teams, recurring invoices
