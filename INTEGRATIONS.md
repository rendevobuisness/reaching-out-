# Reaching Out — integrations and activation

## What is live in the app

- Lead CRM, filters, duplicate checks, CSV import/export and JSON backup.
- Message templates and personalized individual drafts.
- Google Maps search links.
- **OpenStreetMap discovery**: searches public map data by city and category, displays matching mapped businesses, and imports selected results into the lead list. It is free and does not require an API key. Coverage is community-maintained and incomplete; it is not a verified directory and does not guarantee emails or phone numbers.
- WhatsApp and email draft opening. The user reviews and sends each message.

## Why account integrations need setup

The site is a static GitHub Pages application. It has no private server. A static website must not contain Gmail OAuth client secrets, Meta access tokens, WhatsApp credentials, or a private database key. Putting those credentials in browser JavaScript or localStorage would expose them to anyone who can inspect the page.

The following capabilities are therefore not activated just by publishing this repository:

| Capability | What is required |
|---|---|
| Gmail API sending | Google Cloud project, Gmail API, OAuth consent/client setup, and a secure backend that stores tokens |
| WhatsApp Business Platform sending | Meta developer app, approved WhatsApp Business Account/phone number, access token and webhook/backend; messaging rules and templates apply |
| Instagram/Facebook publishing or messaging | Eligible Meta app, business assets, permissions and app review; APIs do not allow unrestricted cold DMs |
| LinkedIn messaging | Approved partner/API access; ordinary developer apps do not have unrestricted messaging permission |
| Multi-device cloud sync | A private database such as Supabase/Firebase plus authentication and security rules |

## Safe activation order

1. Keep using the local workspace and export a JSON backup regularly.
2. Choose a cloud database and configure authentication before enabling sync. Never paste a service-role key into this static site.
3. Configure Gmail OAuth on a server-side function. Request the narrowest permissions possible and send only individually reviewed messages.
4. Set up WhatsApp Business Platform through Meta. Keep tokens server-side and use approved templates where required.
5. Add social channels as profile links and manual, user-reviewed contact actions unless the platform explicitly grants the needed API permission.

## Important

- No messages are sent automatically by this version.
- OpenStreetMap results are suggestions, not endorsements or verification. Check that the business is active and that the contact details are public and correct.
- Do not upload personal WhatsApp session QR codes, cookies, passwords, or long-lived API tokens to GitHub.
- Respect opt-outs, privacy requirements and platform anti-spam rules. Avoid repeated unsolicited bulk messages.
- Because this project currently runs on GitHub Pages, secure server-side integrations require a separate backend deployment and account configuration.