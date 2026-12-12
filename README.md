# Reaching Out

A B2B lead discovery, CRM and outreach workspace. The repository is migrating in stages from its original static GitHub Pages application to a server-backed Next.js platform.

## Existing GitHub Pages application

The existing root `index.html` and Cloudflare Worker are preserved. The static app includes local-first lead management, OpenStreetMap discovery, CSV import/export, JSON backup/restore, and user-reviewed email/WhatsApp drafts. Browser-local records are not automatically synced to the server database.

## Server-backed application

The new app uses Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Redis and BullMQ. GitHub Pages can publish static files but cannot host the Next.js server, PostgreSQL or Redis worker. Deploy the server app to a Node.js-compatible host and provision PostgreSQL and Redis separately.

## Local setup

Requirements: Node.js 20.11+, pnpm 10+, Docker with Compose.

```bash
git clone https://github.com/rendevobuisness/reaching-out-.git
cd reaching-out-
pnpm install
cp .env.example .env
docker compose up -d postgres redis
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000.

## Lead API (first server module)

Set `LEAD_API_TOKEN` in the server environment to a long random secret. The API is intentionally disabled until this is configured. Every request must include:

```http
Authorization: Bearer YOUR_LEAD_API_TOKEN
```

The first workspace is created automatically using slug `default` and the name in `DEFAULT_WORKSPACE_NAME`.

### Create a lead

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Authorization: Bearer YOUR_LEAD_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "Example Physiotherapy",
    "email": "contact@example.dz",
    "phone": "+213555000000",
    "website": "https://example.dz",
    "niche": "Physiotherapy",
    "city": "Oran",
    "country": "Algeria",
    "source": "MANUAL"
  }'
```

### List and filter leads

```bash
curl "http://localhost:3000/api/leads?page=1&limit=25&city=Oran" \
  -H "Authorization: Bearer YOUR_LEAD_API_TOKEN"
```

Optional filters: `q`, `status`, `niche`, `city`. Page size is capped at 100. Duplicate checks normalize email and phone and also compare provider source IDs within the workspace.

## Environment variables

Copy `.env.example` to `.env`. Never commit secrets. The lead API returns 503 until `LEAD_API_TOKEN` is configured and returns 401 for invalid tokens.

## Outreach and data safeguards

- Use user-provided, open, or licensed business data sources and respect their terms, attribution and retention limits.
- A public phone number is not consent to WhatsApp marketing. Require documented opt-in for WhatsApp campaigns.
- Respect opt-outs, bounces, complaints, provider sending limits and applicable privacy/marketing rules.
- Tracking should be optional and disclosed where required.
- Verify payment webhook signatures and process provider event IDs idempotently.

## Payments

Stripe remains an optional payment adapter. Confirm merchant eligibility and supported countries before enabling live checkout. Manual/local payment recording can be used independently.

## Project status

Implemented: Next.js application shell, Prisma data model, database/Redis clients, protected lead list/create API, validation and duplicate checks.

Not yet implemented: user login and workspace membership enforcement, lead scraping integrations, campaign execution, inbox, booking webhooks and payment processing. The current dashboard is a foundation preview, not a live production CRM.

## License

MIT
