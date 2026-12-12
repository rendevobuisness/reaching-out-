# Reaching Out

A responsive, local-first lead discovery and outreach workspace. Static site with no build step.

## Publish with GitHub Pages
1. Open repository **Settings → Pages**.
2. Under Build and deployment, set Source to **GitHub Actions**.
3. The included workflow deploys the site on pushes to `main`.
4. Once the Actions run succeeds, open https://wadietaghzouti20-dot.github.io/reaching-out-/

## Features
- Dashboard and live lead statistics
- Lead database: add, edit, delete, search and status tracking
- Google Maps business search links and manual lead capture
- Personalized message composer and editable templates
- Email drafts (mailto), WhatsApp drafts (wa.me), and phone links
- CSV import/export and JSON backup/restore
- Analytics and responsive mobile layout

## Data and integration boundaries
Data is stored in localStorage in this browser only; it does not sync or upload to a server. Export backups regularly. Business discovery opens Maps for manual review and does not scrape results. Email and WhatsApp open drafts; sending is manual. Direct Gmail sending requires OAuth and a secure backend. Automated WhatsApp requires the official WhatsApp Business Platform. Social APIs need separate app approvals. Never enter passwords, WhatsApp QR sessions, session cookies or personal account tokens here.

CSV headers: `name,niche,city,email,phone,website,source,status,notes`.

Open `index.html` directly to run locally. No dependencies required.