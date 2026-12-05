# WhatsApp Business automation — deployment guide

This project includes a Cloudflare Worker + D1 queue. It sends **only** Meta-approved WhatsApp message templates to contacts with documented, explicit opt-in. It is not a cold-message or bulk-spam tool.

## What it does

- The dashboard queues leads only when their WhatsApp opt-in checkbox is set, consent evidence is present, and a valid phone number is stored.
- Cloudflare D1 holds the delivery queue and opt-outs.
- A scheduled Worker runs every five minutes and attempts one queued message per run.
- Messages use a Meta-approved template with three body parameters: business, niche, city.
- A recipient who replies STOP, UNSUBSCRIBE, CANCEL or QUIT is added to the opt-out table and any queued message for that number is cancelled.
- Temporary failures are retried up to three times, then marked failed.

## Requirements

- A Cloudflare account with Workers and D1 access.
- Node.js and Wrangler on a computer/terminal for deployment (the dashboard itself works on a tablet).
- A Meta developer/business setup with WhatsApp Business Platform and a registered sender number.
- An approved WhatsApp message template containing exactly three body text placeholders in this order: business, niche, city.
- Explicit opt-in from every recipient. A publicly listed phone number is not opt-in.

Account setup, Meta business verification and any billing/legal steps may require an adult's help because the project owner is under 18.

## Deploy

From the repository root, open a terminal in the `worker` directory.

1. Create the D1 database:

   ```sh
   npx wrangler d1 create reaching-out-whatsapp
   ```

2. Copy the returned database ID into `wrangler.toml` at `database_id` (replace the placeholder).
3. Initialize the database:

   ```sh
   npx wrangler d1 execute reaching-out-whatsapp --remote --file=schema.sql
   ```

4. Set private Worker secrets. Each command prompts for the value:

   ```sh
   npx wrangler secret put ADMIN_KEY
   npx wrangler secret put WA_ACCESS_TOKEN
   npx wrangler secret put WA_PHONE_NUMBER_ID
   npx wrangler secret put WA_VERIFY_TOKEN
   npx wrangler secret put META_APP_SECRET
   npx wrangler secret put WA_TEMPLATE_NAME
   ```

5. In `wrangler.toml`, set `GRAPH_API_VERSION` to a currently supported Meta Graph API version and `WA_TEMPLATE_LANGUAGE` to the language of your approved template.
6. Deploy:

   ```sh
   npx wrangler deploy
   ```

Keep the Meta access token and admin key out of GitHub. Never put them in HTML, JavaScript source, screenshots or public issues.

## Connect the dashboard

1. Open the published Reaching Out site and choose **WhatsApp automation**.
2. Enter the deployed Worker URL and private `ADMIN_KEY`.
3. Save connection and press **Test connection**.
4. Edit each lead and record the opt-in checkbox plus factual consent evidence (for example, date and the opt-in form used).
5. Queue opted-in contacts from the automation page.

The admin key is stored in this browser's local storage. Use this only on a device/browser profile you control, and do not share it. For stronger production security, put the dashboard behind Cloudflare Access or add per-user authentication.

## Meta webhook

Configure the WhatsApp webhook callback URL as `https://YOUR-WORKER.workers.dev/webhook`, use the same `WA_VERIFY_TOKEN`, and subscribe to the `messages` field. The webhook verifies Meta's `X-Hub-Signature-256` using `META_APP_SECRET` before handling STOP/UNSUBSCRIBE/CANCEL/QUIT text replies.

## Important limits

- WhatsApp policy requires opt-in and may require approved templates for business-initiated conversations. Respect local law, platform policy, quiet hours, and opt-outs.
- Do not add scraped numbers or cold prospects to the queue.
- One message is attempted per five-minute cron run (up to 12/hour). This conservative pace is intentional; do not bypass platform limits.
- The queue is a scheduled sender, not a guarantee of delivery. Check status and Meta quality limits.
- GitHub Pages cannot safely hold Meta secrets or run background jobs. The separate Worker is the server-side component.
