# SplitFlow

Expense-splitting app with real USDC payments powered by [Pan](https://pan.tech) — an intent-based DeFi API.

Split bills, settle debts on-chain, and earn yield on idle USDC.

## Stack

- **Next.js 16** (App Router + Turbopack)
- **React 19** / TypeScript
- **Tailwind CSS** + shadcn/ui
- **Pan SDK** (`@odisea-labs/pan`) for wallets, transfers, lending, and yields

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy the example and add your Pan API key:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
PAN_API_KEY=pan_sk_your_api_key_here
```

Get an API key at [pan.tech](https://pan.tech).

### 3. Run the dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `PAN_API_KEY` | Yes | Pan API key (`pan_sk_...`). Used server-side only in API routes. |

> **Important:** Never commit `.env.local`. It is already in `.gitignore`.

## Project structure

```
app/
  api/pan/          # Server-side API routes (wallet, balances, transfer, lend, withdraw, yields, intent)
  layout.tsx        # Root layout
  page.tsx          # Entry point → AppShell
components/
  app-shell.tsx     # Main shell with navigation and wallet gate
  dashboard.tsx     # Home view with on-chain balance and group summaries
  send-flow.tsx     # Multi-step USDC send flow via Pan
  group-detail.tsx  # Group expenses and on-chain settlement
  earn.tsx          # Lending/yield UI (deposit, withdraw, APY rates)
  wallet-setup.tsx  # First-visit onboarding (wallet creation)
  fund-wallet.tsx   # Testnet faucet widget
hooks/
  use-pan.ts        # Client-side hook for all Pan operations
lib/
  pan-client.ts     # Server-side Pan SDK singleton
  mock-data.ts      # Expense splitting data and balance calculations
```
