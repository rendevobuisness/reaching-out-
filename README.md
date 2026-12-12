# Reaching Out

A B2B lead discovery, CRM and outreach workspace. The repository is being migrated in stages from its original static GitHub Pages application to a server-backed Next.js platform.

## Current application

The existing GitHub Pages app remains available:

https://wadietaghzouti20-dot.github.io/reaching-out-/

It currently provides:
- Local-first lead CRM with search, filters, status updates and duplicate checks.
- OpenStreetMap business discovery and manual verification.
- CSV import/export and JSON backup/restore.
- Personalized email and WhatsApp drafts that the user reviews and sends.
- Message templates and activity tracking.
- An optional Cloudflare Worker integration for WhatsApp Business Platform, limited to contacts with documented explicit opt-in.

The static app stores data in the current browser only. It does not provide cloud sync or a shared multi-user database.

## New server-backed architecture

The new application foundation is in `src/app` and uses:

| Layer | Technology |
|---|---|
| Web application | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS, Lucide |
| Database | PostgreSQL |
| ORM | Prisma |
| Background jobs | Redis + BullMQ |
| Email | Resend adapter |
| Payments | Provider adapter, optional Stripe |
| Validation | Zod |

The legacy `index.html` and `worker/` implementation are intentionally preserved during migration.

## Requirements

- Node.js 20.11+
- pnpm 10+
- Docker with Compose
- PostgreSQL and Redis (provided by Compose for local development)

## Local setup

1. Clone the repository:

   ```bash
   git clone https://github.com/rendevobuisness/reaching-out-.git
   cd reaching-out-
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

4. Start PostgreSQL and Redis:

   ```bash
   docker compose up -d postgres redis
   ```

5. Generate the Prisma client and apply migrations:

   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

6. Start the Next.js development server:

   ```bash
   pnpm dev
   ```

7. Open http://localhost:3000.

Run the worker separately when its implementation is added:

```bash
pnpm worker
```

## Environment variables

Copy `.env.example` to `.env`. External API credentials are optional until their corresponding integrations are implemented. Never commit `.env`, API keys, OAuth tokens, database passwords or webhook secrets.

## GitHub Pages compatibility

GitHub Pages continues to publish the existing root `index.html` through the current Pages workflow. GitHub Pages cannot run the Next.js server, PostgreSQL or Redis worker. The new server-backed app must be deployed to a Node.js-compatible host with separate PostgreSQL and Redis services.

## Data sourcing and outreach safeguards

- Prefer open datasets, user-provided imports and licensed providers for persistent lead records.
- Respect the source provider's storage, attribution and retention terms.
- Do not treat a public business phone number as consent to WhatsApp marketing.
- Respect opt-outs, bounce and complaint signals, local marketing/privacy rules and provider limits.
- Message tracking is optional and should be disclosed where required.
- Verify payment webhook signatures and process provider event IDs idempotently.

## Payments

Stripe is an optional adapter, not a platform requirement. Merchant eligibility and country support must be checked before enabling live payments. Manual/local payment recording can be used independently of Stripe.

## Project status

This commit establishes the Next.js application shell, local infrastructure configuration and Prisma-ready project foundation. CRM database services, authentication, lead APIs, workers, inbox and payment processing are subsequent modules; the dashboard does not claim those integrations are already live.

## License

MIT
