# Café POS

A full-stack point-of-sale app for small cafés: staff checkout, customer loyalty records, catalog management, a daily sales dashboard, and an order-completed webhook that connects the POS to automation tools like n8n or Zapier.

**Live demo:** [cafe-pos-7xli.onrender.com](https://cafe-pos-7xli.onrender.com/) (hosted on Render's free tier, so the first load can take up to a minute)

Click **Try the demo** on the sign-in screen to open it as a barista, place an order and refund it. No PIN needed. Admin screens are in the screenshots below.

> Built by Dennis Dionisio with AI assistance in Replit. I planned the features, directed the build, worked on it locally, and tested and deployed the app.

Screenshots use sample data (made-up products, customers, and orders).

![Checkout: product grid and current order](docs/screenshots/checkout.jpg)
![Orders: sales ledger with payment method and status](docs/screenshots/orders.jpg)
![Catalog: products with category, price, and status](docs/screenshots/catalog.jpg)
![Automation: order.completed webhook deliveries](docs/screenshots/automation.jpg)

## What it does

**For staff**
- Sign in with a four-digit PIN
- Build orders from the product catalog, including modifiers (size, add-ons)
- Attach a customer and payment method, then complete the order
- Look up past orders and issue refunds
- See today's order count and sales at checkout

**For administrators**
- Manage employees and their PINs
- Manage the product catalog and modifiers
- See today's order count and sales on the dashboard
- Monitor webhook delivery for completed orders

**For customers**
- Customer records by phone number, with a loyalty points balance

## Automation: order-completed webhook

When an order is completed, the app sends an `order.completed` event to the HTTPS address in `ORDER_COMPLETED_WEBHOOK_URL`, for example an n8n or Zapier webhook. From there you can log sales to Google Sheets, notify the team in Slack, or send a receipt.

- The order and its event are saved in the same database transaction, so no completed order is missed
- If the webhook is down, the event stays in the database and is retried later with increasing wait times

## How it's built

| Part | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| API | Node.js, Express 5 |
| Database | PostgreSQL with Drizzle ORM |
| Validation | Zod, generated from an OpenAPI spec (Orval) |
| Workspace | pnpm monorepo |

**Security and data choices**
- Staff PINs are stored as salted scrypt hashes, never as plain text
- Sessions use signed, HTTP-only cookies
- Five wrong PINs in a row block that sign-in for 15 minutes
- Prices are calculated on the server from the current catalog, never taken from the browser

## Project structure

| Folder | Purpose |
|---|---|
| `artifacts/cafe-pos/` | POS web app (React) |
| `artifacts/api-server/` | Express API, staff sessions, orders, webhook delivery |
| `lib/db/src/schema/` | Database tables |
| `lib/api-spec/openapi.yaml` | API contract |

## Run it locally

Requirements: Node.js 22+, pnpm, and a PostgreSQL database.

```bash
pnpm install
cp .env.example .env        # then set DATABASE_URL and SESSION_SECRET
pnpm --filter @workspace/db run push
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/cafe-pos run dev
```

On first use, the app asks you to create the first administrator account.

## Demo sign-in

With `DEMO_MODE=true`, visitors can open the app as a demo barista without asking for a PIN. The demo has no admin access and its orders are deleted after about an hour. See [DEPLOY.md](DEPLOY.md) for the details.

## Deploy

The API server also serves the built web app, so one service and one PostgreSQL database cover everything. See [DEPLOY.md](DEPLOY.md) for step-by-step instructions using Render and a free Neon or Supabase database.

## Contact

Dennis Dionisio · [LinkedIn](https://www.linkedin.com/in/dldionisio) · dldionisio03@gmail.com
